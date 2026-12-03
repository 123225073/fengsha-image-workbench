"""Durable local accounts, wallet, generation and conversations."""

import base64
import hashlib
import hmac
import io
import json
import logging
import os
import re
import secrets
import smtplib
import sqlite3
import ssl
import threading
import time
import uuid
from concurrent.futures import FIRST_COMPLETED, ThreadPoolExecutor, wait
from contextlib import closing
from email.message import EmailMessage
from pathlib import Path
from urllib.parse import quote

from PIL import Image, ImageDraw, ImageOps

import commercial_documents as documents
import commercial_ppt_brief as ppt_brief
import commercial_ppt as ppt_documents
from commercial_ppt_catalog import STYLE_REFERENCES as PPT_STYLE_REFERENCES
import commercial_formats as formats
import commercial_ecommerce as ecommerce
import commercial_image_policy as image_policy
import commercial_provider as provider
import commercial_upscale as upscale
import commercial_web_search as web_search
import commercial_context as chat_context
import commercial_memory as chat_memory
from commercial_projects import owned_ppt_project
import commercial_research as research_tools
from commercial_billing import CREDIT_ADJUSTMENT_MAX

MAX_GENERATION_CONCURRENCY = 20
MAX_WORKBENCH_PROMPT_CHARS = 120_000

_previews = {}
_preview_lock = threading.Lock()


def _publish_job_preview(identifier, image_bytes):
    try:
        with Image.open(io.BytesIO(image_bytes)) as image:
            if image.width * image.height > documents.MAX_IMAGE_PIXELS:
                return
            image.thumbnail((960, 960), Image.Resampling.LANCZOS)
            output = io.BytesIO()
            image.convert("RGBA").save(output, "PNG")
    except (OSError, ValueError, Image.DecompressionBombError):
        return
    with _preview_lock:
        _previews[identifier] = (uuid.uuid4().hex, output.getvalue())


def job_preview(identifier):
    with _preview_lock:
        return _previews.get(identifier)


class CommercialError(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status


def setup(db, data):
    provider.setup(db, data / "provider-secret.key")
    upscale.setup(db)
    image_policy.setup(db)
    db.executescript("""
        CREATE TABLE IF NOT EXISTS invites (
            hash TEXT PRIMARY KEY, expires INTEGER NOT NULL, used_by INTEGER
        );
        CREATE TABLE IF NOT EXISTS credit_codes (
            hash TEXT PRIMARY KEY, amount INTEGER NOT NULL, expires INTEGER NOT NULL, used_by INTEGER
        );
        CREATE TABLE IF NOT EXISTS email_challenges (
            email TEXT, purpose TEXT, hash TEXT NOT NULL, expires INTEGER NOT NULL,
            created INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0,
            PRIMARY KEY(email, purpose)
        );
        CREATE TABLE IF NOT EXISTS operations_audit (
            id INTEGER PRIMARY KEY, actor INTEGER NOT NULL, action TEXT NOT NULL,
            target TEXT NOT NULL, created INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS generation_jobs (
            id TEXT PRIMARY KEY, owner INTEGER NOT NULL REFERENCES users(id),
            request_id TEXT NOT NULL, scope TEXT NOT NULL, label TEXT NOT NULL,
            model_id TEXT NOT NULL, model_name TEXT NOT NULL, provider_model TEXT NOT NULL,
            price INTEGER NOT NULL, payload TEXT NOT NULL, status TEXT NOT NULL,
            asset_id TEXT, submitted_size TEXT, width INTEGER, height INTEGER, error TEXT,
            upstream_id TEXT, created INTEGER NOT NULL, updated INTEGER NOT NULL,
            UNIQUE(owner, request_id)
        );
        CREATE INDEX IF NOT EXISTS generation_queue ON generation_jobs(status,created);
        CREATE INDEX IF NOT EXISTS generation_owner ON generation_jobs(owner,created);
        CREATE TABLE IF NOT EXISTS generation_settings (
            id INTEGER PRIMARY KEY CHECK(id=1), concurrency INTEGER NOT NULL
        );
        INSERT OR IGNORE INTO generation_settings(id, concurrency) VALUES(1, 10);
        CREATE TABLE IF NOT EXISTS asset_details (
            asset_id TEXT PRIMARY KEY REFERENCES assets(id), job_id TEXT REFERENCES generation_jobs(id),
            parent_id TEXT, tags TEXT NOT NULL DEFAULT '', notes TEXT NOT NULL DEFAULT '',
            trashed INTEGER NOT NULL DEFAULT 0, kind TEXT NOT NULL DEFAULT 'upload'
        );
        CREATE TABLE IF NOT EXISTS conversations (
            id TEXT PRIMARY KEY, owner INTEGER NOT NULL REFERENCES users(id),
            title TEXT NOT NULL, updated INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS chat_turns (
            id INTEGER PRIMARY KEY, conversation TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
            request_id TEXT NOT NULL, user_text TEXT NOT NULL, reply TEXT NOT NULL DEFAULT '',
            model_name TEXT NOT NULL, price INTEGER NOT NULL, status TEXT NOT NULL,
            created INTEGER NOT NULL, UNIQUE(conversation, request_id)
        );
        CREATE TABLE IF NOT EXISTS chat_billing (
            owner INTEGER PRIMARY KEY REFERENCES users(id), remainder INTEGER NOT NULL
        );
    """)
    db.execute("""UPDATE generation_jobs SET status='failed', error=?, updated=?
        WHERE status='running' AND json_extract(payload,'$.upscaleMethod')='local'""",
               ("工作台重启时本地放大中断，请重新提交。", now()))
    db.execute("UPDATE generation_jobs SET status='unknown', error=?, updated=? WHERE status='running'",
               ("服务在请求执行期间停止，请核对上游结果。", now()))
    db.execute("UPDATE chat_turns SET status='unknown' WHERE status='running'")
    columns = {item["name"] for item in db.execute("PRAGMA table_info(email_challenges)")}
    if "invite_hash" not in columns:
        db.execute("ALTER TABLE email_challenges ADD COLUMN invite_hash TEXT")
    job_columns = {item["name"] for item in db.execute("PRAGMA table_info(generation_jobs)")}
    if "review" not in job_columns:
        db.execute("ALTER TABLE generation_jobs ADD COLUMN review TEXT")
    if "hidden_at" not in job_columns:
        db.execute("ALTER TABLE generation_jobs ADD COLUMN hidden_at INTEGER")
    turn_columns = {item["name"] for item in db.execute("PRAGMA table_info(chat_turns)")}
    for name in ("token_rates", "token_usage", "upstream_id", "asset_ids", "web_search", "memory_scope", "memory_calls"):
        if name not in turn_columns:
            db.execute(f"ALTER TABLE chat_turns ADD COLUMN {name} TEXT")
    if "discard_reply" not in turn_columns:
        db.execute("ALTER TABLE chat_turns ADD COLUMN discard_reply INTEGER NOT NULL DEFAULT 0")
    chat_memory.setup(db)


def now():
    return int(time.time())


def text(value, label, limit, minimum=1):
    if not isinstance(value, str) or not minimum <= len(value.strip()) <= limit:
        raise CommercialError(400, f"{label}须为 {minimum} 至 {limit} 个字符。")
    return value.strip()


def code_hash(value):
    return hashlib.sha256(value.encode()).hexdigest()


def audit(db, actor, action, target):
    db.execute("INSERT INTO operations_audit(actor,action,target,created) VALUES(?,?,?,?)",
               (actor, action, str(target), now()))


def issue_code(db, actor, kind, payload):
    days = payload.get("days", 7)
    amount = payload.get("amount")
    if type(days) is not int or not 1 <= days <= 90:
        raise CommercialError(400, "有效期为 1 至 90 天。")
    code = secrets.token_urlsafe(18)
    expires = now() + days * 86400
    if kind == "invites":
        db.execute("INSERT INTO invites(hash,expires) VALUES(?,?)", (code_hash(code), expires))
    else:
        if type(amount) is not int or not 1 <= amount <= CREDIT_ADJUSTMENT_MAX:
            raise CommercialError(400, "请输入有效积分金额。")
        db.execute("INSERT INTO credit_codes(hash,amount,expires) VALUES(?,?,?)", (code_hash(code), amount, expires))
    audit(db, actor, "创建邀请码" if kind == "invites" else "创建兑换码", code_hash(code)[:12])
    return {"code": code, "expires": expires}


def validate_invite(db, raw):
    value = text(raw, "邀请码", 80)
    token = code_hash(value)
    row = db.execute("SELECT 1 FROM invites WHERE hash=? AND expires>? AND used_by IS NULL",
                     (token, now())).fetchone()
    if not row:
        raise CommercialError(400, "邀请码无效、已用或已过期。")
    return token


def change_points(db, owner, amount, label, reference=None):
    if amount:
        changed = db.execute("UPDATE users SET points=points+? WHERE id=? AND points+?>=0",
                             (amount, owner, amount)).rowcount
        if not changed:
            raise CommercialError(409, "可用积分不足。")
    db.execute("INSERT INTO ledger(user_id,label,amount,created,job_id) VALUES(?,?,?,?,?)",
               (owner, label, amount, now(), reference))


def redeem(db, owner, raw):
    digest = code_hash(text(raw, "兑换码", 80))
    row = db.execute("SELECT amount FROM credit_codes WHERE hash=? AND expires>? AND used_by IS NULL",
                     (digest, now())).fetchone()
    if not row:
        raise CommercialError(400, "兑换码无效、已用或已过期。")
    db.execute("UPDATE credit_codes SET used_by=? WHERE hash=?", (owner, digest))
    change_points(db, owner, row["amount"], "兑换积分", "credit:" + digest[:32])


def send_code(db, data, email, purpose, raw_invite=None):
    if purpose not in ("register", "reset"):
        raise CommercialError(400, "验证码用途无效。")
    invite = validate_invite(db, raw_invite) if purpose == "register" else None
    exists = db.execute("SELECT active FROM users WHERE email=?", (email,)).fetchone()
    if (purpose == "reset" and (not exists or not exists["active"])) or (purpose == "register" and exists):
        return {"ok": True}
    previous = db.execute("SELECT created FROM email_challenges WHERE email=? AND purpose=?", (email, purpose)).fetchone()
    if previous and now() - previous["created"] < 60:
        raise CommercialError(429, "请等待 60 秒后再发送。")
    if invite:
        bound = db.execute("SELECT email FROM email_challenges WHERE invite_hash=? AND expires>? AND email<>?",
                           (invite, now(), email)).fetchone()
        if bound:
            raise CommercialError(409, "邀请码已用于另一邮箱的验证。")
    code = f"{secrets.randbelow(1000000):06d}"
    digest = code_hash(email + purpose + code)
    db.execute("""INSERT INTO email_challenges(email,purpose,hash,expires,created,invite_hash) VALUES(?,?,?,?,?,?)
        ON CONFLICT(email,purpose) DO UPDATE SET hash=excluded.hash,expires=excluded.expires,
        created=excluded.created,invite_hash=excluded.invite_hash,attempts=0""", (email, purpose, digest, now() + 600, now(), invite))
    body = f"你的{'注册' if purpose == 'register' else '找回密码'}验证码是 {code}，10 分钟内有效。"
    host = os.environ.get("FENGSHA_SMTP_HOST")
    if host:
        message = EmailMessage()
        message["Subject"] = "风沙生图工作台验证码"
        message["From"] = os.environ.get("FENGSHA_SMTP_FROM") or os.environ["FENGSHA_SMTP_USER"]
        message["To"] = email
        message.set_content(body)
        try:
            with smtplib.SMTP_SSL(host, int(os.environ.get("FENGSHA_SMTP_PORT", "465")),
                                  timeout=12, context=ssl.create_default_context()) as smtp:
                smtp.login(os.environ["FENGSHA_SMTP_USER"], os.environ["FENGSHA_SMTP_PASSWORD"])
                smtp.send_message(message)
        except (OSError, smtplib.SMTPException, KeyError) as error:
            raise CommercialError(502, "邮件发送失败，请检查 SMTP 配置。") from error
    else:
        outbox = data / "mail-outbox"
        outbox.mkdir(exist_ok=True)
        (outbox / (uuid.uuid4().hex + ".txt")).write_text(f"To: {email}\n\n{body}\n", encoding="utf-8")
    return {"ok": True}


def verify_code(db, email, purpose, raw, invite=None):
    row = db.execute("SELECT * FROM email_challenges WHERE email=? AND purpose=?", (email, purpose)).fetchone()
    if not row or row["expires"] <= now() or row["attempts"] >= 5:
        raise CommercialError(400, "验证码已失效，请重新发送。")
    if invite != row["invite_hash"]:
        raise CommercialError(400, "请用发送验证码时填写的邀请码。")
    digest = code_hash(email + purpose + str(raw))
    if not hmac.compare_digest(row["hash"], digest):
        db.execute("UPDATE email_challenges SET attempts=attempts+1 WHERE email=? AND purpose=?", (email, purpose))
        db.commit()
        raise CommercialError(400, "验证码不正确。")
    db.execute("DELETE FROM email_challenges WHERE email=? AND purpose=?", (email, purpose))


def owned_asset(db, owner, identifier, image_only=False, include_trash=False):
    row = db.execute("""SELECT a.*, COALESCE(d.trashed,0) AS trashed, COALESCE(d.kind,'upload') AS kind
        FROM assets a LEFT JOIN asset_details d ON d.asset_id=a.id WHERE a.id=? AND a.user_id=?""",
                     (identifier, owner)).fetchone()
    if not row or (row["trashed"] and not include_trash):
        raise CommercialError(404, "素材不存在或不可用。")
    if image_only and row["mime"] not in provider.IMAGE_TYPES:
        raise CommercialError(400, "请选择 PNG、JPEG、WebP 或 GIF 图片。")
    return row


def validate_input_images(db, owner, identifiers, *, check_total=False):
    total = 0
    for identifier in identifiers:
        asset = owned_asset(db, owner, identifier, image_only=True)
        if check_total:
            total += asset["size"]
    if total >= provider.MAX_IMAGE:
        raise CommercialError(413, "所选参考图合计已达到 64 MB，请缩小部分图片或移除后再提交。")


def list_assets(db, owner, trash=False):
    rows = db.execute("""SELECT a.id,a.name,a.mime,a.size,a.created,COALESCE(d.kind,'upload') AS kind,
        COALESCE(d.tags,'') AS tags,COALESCE(d.notes,'') AS notes,d.parent_id AS parentId,d.job_id AS jobId,
        j.model_name AS modelName,j.width,j.height,
        CASE WHEN j.scope='poster' THEN json_extract(j.payload,'$.context.posterPromptOnly') END AS posterPromptOnly
        FROM assets a LEFT JOIN asset_details d ON d.asset_id=a.id
        LEFT JOIN generation_jobs j ON j.id=d.job_id
        WHERE a.user_id=? AND COALESCE(d.trashed,0)=? ORDER BY a.created DESC,a.rowid DESC""",
                      (owner, int(trash)))
    return [dict(row) for row in rows]


def asset_metadata(db, owner, identifier, payload):
    asset = owned_asset(db, owner, identifier, include_trash=True)
    if "trashed" in payload:
        if type(payload["trashed"]) is not bool:
            raise CommercialError(400, "素材状态无效。")
        db.execute("""INSERT INTO asset_details(asset_id,trashed) VALUES(?,?)
            ON CONFLICT(asset_id) DO UPDATE SET trashed=excluded.trashed""", (identifier, int(payload["trashed"])))
        return {"ok": True}
    name = text(payload.get("name"), "素材名称", 120)
    extension = Path(asset["name"]).suffix
    if extension and not name.lower().endswith(extension.lower()):
        name += extension
    tags = text(payload.get("tags", ""), "标签", 200, 0)
    notes = text(payload.get("notes", ""), "备注", 2000, 0)
    db.execute("UPDATE assets SET name=? WHERE id=?", (name, identifier))
    db.execute("""INSERT INTO asset_details(asset_id,tags,notes) VALUES(?,?,?)
        ON CONFLICT(asset_id) DO UPDATE SET tags=excluded.tags,notes=excluded.notes""", (identifier, tags, notes))
    return {"ok": True}


def prompt_record(db, owner, identifier):
    owned_asset(db, owner, identifier)
    row = db.execute("""SELECT j.payload,j.model_name,j.provider_model,j.submitted_size,j.width,j.height,j.id
        FROM asset_details d JOIN generation_jobs j ON j.id=d.job_id WHERE d.asset_id=?""",
                     (identifier,)).fetchone()
    if not row:
        return {"prompt": None}
    request = json.loads(row["payload"])
    return {"prompt": request.get("actualPrompt", request["prompt"]), "modelName": row["model_name"], "model": row["provider_model"],
            "referenceIds": request["imageIds"], "requestedSize": request["size"],
            "submittedSize": row["submitted_size"], "width": row["width"], "height": row["height"], "jobId": row["id"]}


def job_record(row):
    payload = json.loads(row["payload"])
    context = payload.get("context", {})
    if row["scope"] == "image" and not context.get("operation"):
        legacy_edits = {"圈选修改", "换背景", "抠图", "扩图", "超分", "裁剪缩放", "图片文字提取"}
        editing = payload.get("mask") or payload.get("regions") or row["label"] in legacy_edits
        context["operation"] = "edit" if editing else "generate"
    preview = job_preview(row["id"]) if row["status"] == "running" else None
    return {"id": row["id"], "scope": row["scope"], "label": row["label"], "modelName": row["model_name"],
            "hidden": row["hidden_at"] is not None,
            "status": row["status"], "price": row["price"], "assetId": row["asset_id"],
            "requestedSize": payload["size"], "submittedSize": row["submitted_size"], "width": row["width"], "height": row["height"],
            "error": row["error"], "review": row["review"], "upstreamId": row["upstream_id"],
            "created": row["created"], "updated": row["updated"], "previewVersion": preview[0] if preview else None,
            "context": context, "upscaleMethod": payload.get("upscaleMethod"),
            "storyboardSize": payload.get("storyboardSize")}


def job_detail(db, owner, identifier, *, store=None):
    row = db.execute("SELECT * FROM generation_jobs WHERE id=? AND owner=?", (identifier, owner)).fetchone()
    if not row:
        raise CommercialError(404, "任务不存在。")
    record = job_record(row)
    if store is not None:
        payload = json.loads(row["payload"])
        record["prompt"] = payload.get("actualPrompt", payload["prompt"])
        record["canCheckResult"] = (row["status"] == "unknown" and bool(row["upstream_id"])
                                    and payload.get("upscaleMethod") == "aliyun")
        inputs = []
        for asset_id in payload.get("imageIds", []):
            asset = db.execute("""SELECT a.name, COALESCE(d.trashed,0) AS trashed, d.job_id
                FROM assets a LEFT JOIN asset_details d ON d.asset_id=a.id WHERE a.id=? AND a.user_id=?""",
                               (asset_id, owner)).fetchone()
            inputs.append({"id": asset_id, "name": asset["name"] if asset else "原图已不可用",
                           "available": bool(asset and not asset["trashed"] and store.exists(asset_id)),
                           "trashed": bool(asset and asset["trashed"]),
                           "jobId": asset["job_id"] if asset else None})
        record["inputs"] = inputs
        if record["assetId"]:
            try:
                result = owned_asset(db, owner, record["assetId"], include_trash=True)
                record["assetAvailable"] = not result["trashed"] and store.exists(result["id"])
            except CommercialError:
                record["assetAvailable"] = False
    return record


def check_upscale_job(db, owner, identifier, store):
    row = db.execute("SELECT * FROM generation_jobs WHERE id=? AND owner=?", (identifier, owner)).fetchone()
    if (not row or row["status"] != "unknown" or not row["upstream_id"]
            or json.loads(row["payload"]).get("upscaleMethod") != "aliyun"):
        raise CommercialError(409, "此任务没有可继续查询的百炼任务编号。")
    upscale.ready(db, owner, "aliyun")
    db.execute("UPDATE generation_jobs SET status='queued',error=NULL,updated=? WHERE id=? AND status='unknown'",
               (now(), identifier))
    return job_detail(db, owner, identifier, store=store)


def generation_output(scope, value, image_ids, mask):
    if value is None:
        return None
    if scope != "image" or not isinstance(value, dict) or value.get("format") not in ("gif", "svg"):
        raise CommercialError(400, "输出格式无效。")
    output_format = value["format"]
    method = value.get("method", "native")
    if method not in ("native", "sheet" if output_format == "gif" else "trace"):
        raise CommercialError(400, "该格式不支持所选制作方式。")
    if mask or (output_format == "svg" and image_ids):
        raise CommercialError(400, "此格式不支持圈选编辑，SVG 使用文字生成。")
    if output_format == "svg":
        if method == "trace" and not formats.tracer_available():
            raise CommercialError(503, "当前工作台缺少矢量描摹组件。")
        return {"format": "svg", "method": method}
    frames, duration = value.get("frames"), value.get("frameDurationMs")
    if (type(frames) is not int or not formats.GIF_MIN_FRAMES <= frames <= formats.GIF_MAX_FRAMES
            or type(duration) is not int or not formats.GIF_MIN_FRAME_DURATION_MS <= duration <= formats.GIF_MAX_FRAME_DURATION_MS
            or duration % formats.GIF_DURATION_STEP_MS):
        raise CommercialError(400, "GIF 可用 2–16 帧，每帧 20–2000 毫秒（按 10 毫秒递增）。")
    if method == "sheet" and frames not in formats.GRID:
        raise CommercialError(400, "分镜合成支持 4、6、8、9、12 或 16 帧。")
    output = {"format": "gif", "method": method, "frames": frames, "frameDurationMs": duration}
    if "sequence" in value:
        if method != "sheet" or type(value["sequence"]) is not bool:
            raise CommercialError(400, "分段生成设置无效。")
        output["sequence"] = value["sequence"]
    return output


def check_generation_output(model, output):
    if output and output.get("method", "native") == "native" and output["format"] not in model["capabilities"]:
        raise CommercialError(409, "当前模型未开通所选输出格式。")


def submit_jobs(db, owner, body, *, upscale_method=None):
    requests = body.get("requests")
    if not isinstance(requests, list) or not requests:
        raise CommercialError(400, "请提交至少一个任务。")
    if len(requests) > 12:
        is_ppt_batch = len(requests) <= ppt_documents.MAX_OUTPUT_SLIDES and all(
            isinstance(item, dict) and item.get("scope") == "ppt" for item in requests)
        is_ip_kit = len(requests) <= 18 and all(
            isinstance(item, dict) and item.get("scope") == "image" and isinstance(item.get("context"), dict)
            and item["context"].get("documentId") == "creative-labs" and item["context"].get("tool") == "ip_kit"
            for item in requests)
        if not (is_ppt_batch or is_ip_kit):
            raise CommercialError(400, "普通批次一次可提交 1 至 12 个任务，IP 物料套装最多 18 个。")
    records = []
    for item in requests:
        if not isinstance(item, dict):
            raise CommercialError(400, "生成参数格式无效。")
        request_id = text(item.get("requestId"), "请求号", 80)
        existing = db.execute("SELECT * FROM generation_jobs WHERE owner=? AND request_id=?", (owner, request_id)).fetchone()
        if existing:
            records.append(job_record(existing))
            continue
        scope = item.get("scope")
        if scope not in ("image", "poster", "ppt"):
            raise CommercialError(400, "任务所属工作台无效。")
        prompt = text(item.get("prompt"), "生成提示词", 12000)
        label = text(item.get("label"), "任务名称", 100)
        size = item.get("size")
        if not isinstance(size, str) or not re.fullmatch(r"\d{1,4}x\d{1,4}", size) or any(
                not (1 if upscale_method else 64) <= int(dim) <= (8192 if upscale_method else 4096)
                for dim in size.split("x")):
            raise CommercialError(400, "输出尺寸无效。")
        image_ids = item.get("imageIds", [])
        if (not isinstance(image_ids, list) or len(image_ids) > provider.MAX_INPUT_IMAGES
                or any(not isinstance(key, str) for key in image_ids) or len(set(image_ids)) != len(image_ids)):
            raise CommercialError(400, "参考图片格式无效。")
        validate_input_images(db, owner, image_ids, check_total=scope == "image" and not (
            item.get("regions") or item.get("mask") or upscale_method))
        mask = item.get("mask")
        regions = item.get("regions")
        if mask is not None and (not image_ids or regions is not None or not valid_rectangle(mask)):
            raise CommercialError(400, "请圈选有效的原图区域。")
        if regions is not None:
            regions = edit_regions(regions, image_ids)
        output = generation_output(scope, item.get("output"), image_ids, regions or mask)
        if output and output.get("method") == "sheet" and any(int(dim) > formats.GIF_MAX_EDGE for dim in size.split("x")):
            raise CommercialError(400, f"分镜合成的单帧尺寸最大为 {formats.GIF_MAX_EDGE} 像素。")
        raw_context = item.get("context")
        style_reference = raw_context.get("pptStyleReference") if scope == "ppt" and isinstance(raw_context, dict) else None
        if style_reference is not None and (not isinstance(style_reference, str) or style_reference not in PPT_STYLE_REFERENCES):
            raise CommercialError(400, "未知的 PPT 视觉参考图。")
        poster_shot = raw_context.get("posterShot") if scope == "poster" and isinstance(raw_context, dict) else None
        if poster_shot is not None:
            if not isinstance(poster_shot, str) or poster_shot not in ecommerce.SHOT_RULES:
                raise CommercialError(400, "海报出图方向无效。")
            prompt = ecommerce.shot_instructions(poster_shot) + "\n" + prompt
        effective_prompt = region_prompt(prompt, regions, image_ids) if regions else prompt
        if len(effective_prompt) > 12000:
            raise CommercialError(400, "修改描述过长，请精简后再提交。")
        if upscale_method:
            name, identifier = upscale.METHODS[upscale_method]
            model = {"name": name, "id": identifier, "model": identifier, "price": 0}
        else:
            check_image_policy(db, effective_prompt)
            references = [*image_ids, style_reference] if style_reference else image_ids
            capability = image_capability(references, regions or mask)
            model = provider.resolve(db, "image", item.get("modelId"), capability)
            check_generation_output(model, output)
            check_image_count(model, references)
        if type(item.get("unitPrice")) is not int or item["unitPrice"] != model["price"]:
            raise CommercialError(409, "模型价格已更新，请重新查看报价。")
        context = {}
        if raw_context is not None:
            if not isinstance(raw_context, dict):
                raise CommercialError(400, "项目上下文无效。")
            context["documentId"] = text(raw_context.get("documentId"), "项目引用", 60)
            if scope == "image" and raw_context.get("operation") in ("generate", "edit"):
                context["operation"] = raw_context["operation"]
                tool = raw_context.get("tool")
                if isinstance(tool, str) and re.fullmatch(r"[a-z][a-z_]{0,40}", tool):
                    context["tool"] = tool
            if scope == "poster" and "formatId" in raw_context:
                format_id = raw_context["formatId"]
                if not isinstance(format_id, str) or format_id not in POSTER_FORMATS:
                    raise CommercialError(400, "海报尺寸标识无效。")
                context["formatId"] = format_id
            if poster_shot:
                context["posterShot"] = poster_shot
            if scope == "poster" and raw_context.get("posterPromptOnly") is True:
                context["posterPromptOnly"] = True
            if scope == "poster" and raw_context.get("variantSlot"):
                variant_slot = raw_context["variantSlot"]
                if not isinstance(variant_slot, str) or not re.fullmatch(r"[A-Za-z0-9_-]{1,32}", variant_slot):
                    raise CommercialError(400, "海报方案槽位无效。")
                context["variantSlot"] = variant_slot
            if scope == "poster" and raw_context.get("sourceAssetId"):
                source_asset_id = raw_context["sourceAssetId"]
                if not isinstance(source_asset_id, str) or not db.execute(
                        "SELECT 1 FROM assets WHERE id=? AND user_id=? AND mime LIKE 'image/%'",
                        (source_asset_id, owner)).fetchone():
                    raise CommercialError(400, "基准海报素材不存在或无权使用。")
                context["sourceAssetId"] = source_asset_id
            if scope == "poster" and "posterCopy" in raw_context:
                copy = raw_context["posterCopy"]
                if not isinstance(copy, dict):
                    raise CommercialError(400, "海报文案格式无效。")
                saved_copy = {key: text(copy.get(key, ""), "海报文案", 300, 0) for key in ("title", "subtitle", "date")}
                for key in ("logoId", "qrId"):
                    identifier = copy.get(key, "")
                    if not isinstance(identifier, str) or (identifier and not db.execute(
                            "SELECT 1 FROM assets WHERE id=? AND user_id=? AND mime LIKE 'image/%'",
                            (identifier, owner)).fetchone()):
                        raise CommercialError(400, "海报标识素材不存在或无权使用。")
                    saved_copy[key] = identifier
                context["posterCopy"] = saved_copy
            if scope == "ppt":
                index, phase = raw_context.get("index"), raw_context.get("phase")
                if type(index) is not int or not 0 <= index < ppt_documents.MAX_OUTPUT_SLIDES or phase not in ("board", "final", "redo"):
                    raise CommercialError(400, "幻灯片上下文无效。")
                context.update(index=index, phase=phase)
                if project_id := raw_context.get("projectId"):
                    if project_id != context["documentId"] or not owned_ppt_project(db, owner, project_id, active=True):
                        raise CommercialError(409, "PPT 项目已删除或归档，请重新打开活动项目后再生成。")
                    context["projectId"] = project_id
                if style_reference:
                    context["pptStyleReference"] = style_reference
                if raw_context.get("regenerate") is True:
                    context["regenerate"] = True
                if raw_context.get("generationId"):
                    context["generationId"] = text(raw_context["generationId"], "PPT 版本引用", 60)
                # Ignore reviewModel from older drafts: a generation quote covers one image call.
        if scope == "poster" and context and db.execute("""
            SELECT 1 FROM generation_jobs WHERE owner=? AND scope='poster' AND status IN ('queued','running')
            AND json_extract(payload,'$.context.documentId')=?
            AND COALESCE(json_extract(payload,'$.context.formatId'),'main')=?
            AND COALESCE(json_extract(payload,'$.context.variantSlot'),'')=? LIMIT 1
            """, (owner, context["documentId"], context.get("formatId", "main"), context.get("variantSlot", ""))).fetchone():
            raise CommercialError(409, "同一海报尺寸已有任务在排队或生成，请刷新后选择尚未提交的尺寸。")
        if scope == "ppt" and context.get("generationId") and db.execute("""
            SELECT 1 FROM generation_jobs WHERE owner=? AND scope='ppt' AND status IN ('queued','running')
            AND json_extract(payload,'$.context.documentId')=?
            AND json_extract(payload,'$.context.generationId')=?
            AND json_extract(payload,'$.context.index')=?
            AND (json_extract(payload,'$.context.phase')='board')=?
            LIMIT 1
            """, (owner, context["documentId"], context["generationId"], context["index"], context["phase"] == "board")).fetchone():
            raise CommercialError(409, "该 PPT 页已有任务在排队或生成，请刷新分镜后再提交。")
        identifier = uuid.uuid4().hex
        if model["price"]:
            change_points(db, owner, -model["price"], "预留 · " + label, "reserve:" + identifier)
        payload = {"prompt": prompt, "size": size, "imageIds": image_ids, "mask": mask, "context": context}
        if upscale_method:
            payload["upscaleMethod"] = upscale_method
        if output:
            context["operation"] = "generate"
            context["outputFormat"] = output["format"]
            context["outputMethod"] = output["method"]
            payload["output"] = output
        if regions:
            payload.update(regions=regions, actualPrompt=effective_prompt)
        params = json.dumps(payload, ensure_ascii=False)
        db.execute("""INSERT INTO generation_jobs(id,owner,request_id,scope,label,model_id,model_name,
            provider_model,price,payload,status,created,updated) VALUES(?,?,?,?,?,?,?,?,?,?,'queued',?,?)""",
                   (identifier, owner, request_id, scope, label, model["id"], model["name"], model["model"],
                    model["price"], params, now(), now()))
        records.append(job_detail(db, owner, identifier))
    return {"jobs": records}


def finish_job(db, row, status, error=None, upstream_id=None):
    db.execute("UPDATE generation_jobs SET status=?,error=?,upstream_id=COALESCE(?,upstream_id),updated=? WHERE id=?",
               (status, error, upstream_id, now(), row["id"]))
    if not row["price"]:
        return
    if status in ("failed", "cancelled"):
        change_points(db, row["owner"], row["price"], "释放 · " + row["label"], "release:" + row["id"])
    elif status == "succeeded":
        change_points(db, row["owner"], 0, "结算 · " + row["label"], "settle:" + row["id"])


def image_capability(image_ids, mask):
    return "mask" if mask else "multiReference" if len(image_ids) > 1 else "reference" if image_ids else "generate"


def check_image_policy(db, prompt):
    if not image_policy.settings(db)["enabled"]:
        return prompt
    reason = image_policy.violation(prompt)
    if reason:
        raise CommercialError(422, reason)
    return image_policy.apply(prompt)


def check_image_count(model, image_ids):
    if len(image_ids) > model["maxReferences"]:
        raise CommercialError(400, f"当前模型最多可提交 {model['maxReferences']} 张图片，包含原图。")
    if len(image_ids) > 1 and "multiReference" not in model["capabilities"]:
        raise CommercialError(400, "当前模型未开启多图输入。")


def valid_rectangle(value):
    return (isinstance(value, dict)
            and all(type(value.get(key)) in (int, float) and 0 <= value[key] <= 100 for key in "xywh")
            and value["w"] > 0 and value["h"] > 0
            and value["x"] + value["w"] <= 100.01 and value["y"] + value["h"] <= 100.01)


def edit_regions(values, image_ids):
    if not image_ids or not isinstance(values, list) or not 1 <= len(values) <= 12:
        raise CommercialError(400, "请在原图圈选 1 至 12 个有效区域。")
    regions = []
    for item in values:
        if not valid_rectangle(item):
            raise CommercialError(400, "修改区域超出原图范围。")
        region = {key: item[key] for key in "xywh"}
        region["note"] = text(item.get("note", ""), "区域说明", 600, minimum=0)
        reference_id = item.get("referenceId")
        placement = item.get("referencePlacement")
        if reference_id is not None:
            if reference_id not in image_ids[1:]:
                raise CommercialError(400, "请重新绑定已上传的参考图。")
            if placement is not None and (not valid_rectangle(placement)
                    or any(placement[axis] < region[axis] - .01
                           or placement[axis] + placement[length] > region[axis] + region[length] + .01
                           for axis, length in (("x", "w"), ("y", "h")))):
                raise CommercialError(400, "参考图摆放范围超出所属选区。")
            region["referenceId"] = reference_id
            region["referencePlacement"] = {key: (placement or item)[key] for key in "xywh"}
        elif placement is not None:
            raise CommercialError(400, "请先为摆放位置选择一张参考图。")
        regions.append(region)
    return regions


def region_prompt(prompt, regions, image_ids):
    lines = [prompt, "以第一张图为待编辑图。只编辑蒙版内的指定区域，保留其他内容、构图和文字。"]
    for index, region in enumerate(regions, 1):
        x, y, w, h = (region[key] for key in "xywh")
        line = f"区域 {index}（左 {x:g}%、上 {y:g}%、宽 {w:g}%、高 {h:g}%）：{region['note'] or '按整体修改要求处理。'}"
        if region.get("referenceId"):
            number = image_ids.index(region["referenceId"]) + 1
            line += f" 将第 {number} 张输入图的内容按第一张图中的摆放位置自然融入，处理边缘、光影和透视。"
        lines.append(line)
    return "\n".join(lines)


def cancel_job(db, owner, identifier):
    row = db.execute("SELECT * FROM generation_jobs WHERE id=? AND owner=?", (identifier, owner)).fetchone()
    if not row or row["status"] != "queued":
        raise CommercialError(409, "只有等待执行的任务可以取消。")
    finish_job(db, row, "cancelled")
    return job_detail(db, owner, identifier)


def delete_job(db, owner, identifier):
    row = db.execute("SELECT * FROM generation_jobs WHERE id=? AND owner=?", (identifier, owner)).fetchone()
    if not row:
        raise CommercialError(404, "任务不存在。")
    if row["hidden_at"] is None:
        if row["status"] == "queued":
            finish_job(db, row, "cancelled")
        db.execute("UPDATE generation_jobs SET hidden_at=? WHERE id=?", (now(), identifier))
    return job_detail(db, owner, identifier)


def generation_settings(db):
    return {"concurrency": db.execute("SELECT concurrency FROM generation_settings WHERE id=1").fetchone()[0],
            "maximum": MAX_GENERATION_CONCURRENCY}


def mask_image(source, selection):
    with Image.open(io.BytesIO(source)) as image:
        width, height = ImageOps.exif_transpose(image).size
    mask = Image.new("RGBA", (width, height), (255, 255, 255, 255))
    draw = ImageDraw.Draw(mask)
    for region in selection if isinstance(selection, list) else [selection]:
        left, top, right, bottom = pixel_rectangle(region, width, height)
        draw.rectangle((left, top, right - 1, bottom - 1), fill=(0, 0, 0, 0))
    buffer = io.BytesIO()
    mask.save(buffer, "PNG")
    return ("mask.png", "image/png", buffer.getvalue())


def pixel_rectangle(region, width, height):
    x, y, w, h = (region[key] / 100 for key in "xywh")
    left, top = min(width - 1, round(x * width)), min(height - 1, round(y * height))
    return left, top, min(width, max(left + 1, round((x + w) * width))), min(height, max(top + 1, round((y + h) * height)))


def prepare_region_edit(media, image_ids, regions):
    with Image.open(io.BytesIO(media[0][2])) as image:
        canvas = ImageOps.exif_transpose(image).convert("RGBA")
    for region in regions:
        reference_id = region.get("referenceId")
        if not reference_id:
            continue
        reference = media[image_ids.index(reference_id)][2]
        left, top, right, bottom = pixel_rectangle(region["referencePlacement"], *canvas.size)
        with Image.open(io.BytesIO(reference)) as image:
            image = ImageOps.exif_transpose(image).convert("RGBA")
            scale = min((right - left) / image.width, (bottom - top) / image.height)
            dimensions = (max(1, round(image.width * scale)), max(1, round(image.height * scale)))
            placed = image.resize(dimensions, Image.Resampling.LANCZOS)
        canvas.alpha_composite(placed, (left + (right - left - placed.width) // 2, top + (bottom - top - placed.height) // 2))
    buffer = io.BytesIO()
    canvas.save(buffer, "PNG")
    media[0] = ("edit-source.png", "image/png", buffer.getvalue())
    return mask_image(media[0][2], regions)


def archive_image(db, store, row, payload, data, submitted):
    output_format = payload.get("output", {}).get("format")
    if output_format == "svg":
        width, height = provider.svg_dimensions(data)
        extension, mime = ".svg", "image/svg+xml"
    else:
        with Image.open(io.BytesIO(data)) as image:
            width, height = image.size
            extension, mime = {"PNG": (".png", "image/png"), "JPEG": (".jpg", "image/jpeg"),
                               "WEBP": (".webp", "image/webp"), "GIF": (".gif", "image/gif")}[image.format]
            if output_format == "gif" and (image.format != "GIF" or not 2 <= image.n_frames <= 16):
                raise ValueError("Expected an animated GIF")
            image.verify()
    identifier = row["id"]
    name = re.sub(r'[\\/:*?"<>|\x00-\x1f]', "_", row["label"])[:95] + extension
    store.put(identifier, data)
    db.execute("INSERT INTO assets(id,user_id,name,mime,size,created) VALUES(?,?,?,?,?,?)",
               (identifier, row["owner"], name, mime, len(data), now()))
    db.execute("INSERT INTO asset_details(asset_id,job_id,parent_id,kind) VALUES(?,?,?,?)",
               (identifier, identifier, next(iter(payload["imageIds"]), None), row["scope"]))
    db.execute("UPDATE generation_jobs SET asset_id=?,submitted_size=?,width=?,height=? WHERE id=?",
               (identifier, submitted, width, height, row["id"]))
    finish_job(db, row, "succeeded")


def review_slide(database, model, payload, data, submitted):
    """Keep legacy queued jobs readable without issuing any unquoted model calls."""
    note = "已保留原成稿，请手工核对标题、数字和术语。" if payload.get("context", {}).get("reviewModel") else None
    return data, submitted, note


def worker(database, store, shutdown, on_success=None):
    active = set()
    with ThreadPoolExecutor(max_workers=MAX_GENERATION_CONCURRENCY, thread_name_prefix="image-job") as pool:
        while not shutdown.is_set():
            for future in tuple(active):
                if future.done():
                    active.remove(future)
                    if future.exception():
                        logging.error("Unexpected generation worker error", exc_info=future.exception())
            try:
                with database() as db:
                    concurrency = generation_settings(db)["concurrency"]
                    capacity = max(0, concurrency - len(active))
                    queued = []
                    if capacity:
                        db.execute("BEGIN IMMEDIATE")
                        capacity = max(0, generation_settings(db)["concurrency"] - len(active))
                        queued = db.execute(
                            "SELECT * FROM generation_jobs WHERE status='queued' ORDER BY rowid LIMIT ?", (capacity,)
                        ).fetchall()
                        db.executemany("UPDATE generation_jobs SET status='running',updated=? WHERE id=?",
                                       ((now(), row["id"]) for row in queued))
                for row in queued:
                    active.add(pool.submit(run_job, database, store, row, on_success))
            except Exception:
                logging.exception("Unable to dispatch generation jobs")
            if active:
                wait(active, timeout=.35, return_when=FIRST_COMPLETED)
            else:
                shutdown.wait(.35)


def run_upscale(database, store, row, payload):
    method = payload["upscaleMethod"]
    target = tuple(map(int, payload["size"].split("x")))
    task_id = row["upstream_id"]
    with database() as db:
        upscale.ready(db, row["owner"], method)
        key = provider._connection_key(db, upscale.credential(db, row["owner"])) if method == "aliyun" else None
        if not task_id:
            owned_asset(db, row["owner"], payload["imageIds"][0], image_only=True, include_trash=True)
    if not task_id:
        source = upscale.source_image(store.read(payload["imageIds"][0]))
        if method == "local":
            data, model = upscale.local_image(source, target)
            note = "本机显存不足，已使用低显存超分模型。" if model != upscale.LOCAL_MODEL else None
            return data, None, note
        task_id = upscale.submit_aliyun(key, source, target)
        with database() as db:
            db.execute("UPDATE generation_jobs SET upstream_id=? WHERE id=?", (task_id, row["id"]))
    return upscale.wait_aliyun(key, task_id, target), task_id, None


def run_job(database, store, row, on_success):
    succeeded = False
    payload = {}
    try:
        payload = json.loads(row["payload"])
        if payload.get("upscaleMethod"):
            data, task_id, review = run_upscale(database, store, row, payload)
            receipt, submitted = {"requestId": task_id}, None
        else:
            data, submitted, receipt, review = run_generation(database, store, row, payload)
        try:
            with database() as db:
                db.execute("BEGIN IMMEDIATE")
                db.execute("UPDATE generation_jobs SET upstream_id=?,review=?,payload=? WHERE id=?",
                           (receipt.get("requestId"), review, json.dumps(payload, ensure_ascii=False), row["id"]))
                archive_image(db, store, row, payload, data, submitted)
            succeeded = True
        except (OSError, ValueError, KeyError, sqlite3.Error) as error:
            if payload.get("upscaleMethod") == "local":
                raise CommercialError(500, "本地放大完成，但未能保存成品。") from error
            raise provider.ProviderError(502, "已收到上游结果，归档未完成，请核对。",
                                         uncertain=True, request_id=receipt.get("requestId")) from error
    except (provider.ProviderError, CommercialError, OSError) as error:
        with database() as db:
            db.execute("BEGIN IMMEDIATE")
            uncertain = getattr(error, "uncertain", False) or bool(row["upstream_id"] and getattr(error, "request_id", None) is None)
            status = "unknown" if uncertain else "failed"
            finish_job(db, row, status, str(error) if not isinstance(error, OSError) else "无法读取素材文件。",
                       getattr(error, "request_id", None))
    except Exception:
        logging.exception("Generation job %s could not complete", row["id"])
        with database() as db:
            db.execute("BEGIN IMMEDIATE")
            if payload.get("upscaleMethod") == "local":
                finish_job(db, row, "failed", "本地放大中断，未保存成品。")
            else:
                finish_job(db, row, "unknown", "任务异常中止，请核对上游结果。")
    finally:
        with _preview_lock:
            _previews.pop(row["id"], None)

    if succeeded and on_success is not None:
        on_success(database, store, row["id"])


def run_generation(database, store, row, payload):
    context = payload.get("context", {})
    style_key = context.get("pptStyleReference")
    style_reference = PPT_STYLE_REFERENCES.get(style_key) if style_key and row["scope"] == "ppt" else None
    reference_ids = [*payload["imageIds"], style_reference.name] if style_reference else payload["imageIds"]
    with database() as db:
        regions = payload.get("regions")
        prompt = check_image_policy(db, payload.get("actualPrompt", payload["prompt"]))
        model = provider.resolve(db, "image", row["model_id"], image_capability(reference_ids, regions or payload["mask"]))
        if model["model"] != row["provider_model"]:
            raise CommercialError(409, "模型配置已变更，请重新提交。")
        check_image_count(model, reference_ids)
        check_generation_output(model, payload.get("output"))
        images = [owned_asset(db, row["owner"], key, True, True) for key in payload["imageIds"]]
    media = [(item["name"], item["mime"], store.read(item["id"])) for item in images]
    if style_reference:
        try:
            media.append((style_reference.name, "image/jpeg", style_reference.read_bytes()))
        except OSError as error:
            raise CommercialError(500, "PPT 视觉参考图无法读取，请重新安装模板文件。") from error
    try:
        mask = (prepare_region_edit(media, payload["imageIds"], regions) if regions
                else mask_image(media[0][2], payload["mask"]) if payload["mask"] else None)
    except (OSError, ValueError, Image.DecompressionBombError) as error:
        raise CommercialError(400, "无法处理选区所用的图片，请重新上传。") from error
    receipt = {}
    output = payload.get("output")
    derived = output and output.get("method", "native") != "native"
    request_prompt, request_size = formats.raster_request(prompt, payload["size"], output) if derived else (prompt, payload["size"])
    options = {"output": output} if output and not derived else {}
    full_result = derived or context.get("regenerate") or context.get("phase") == "redo"
    data, submitted = provider.generate(model, request_prompt, request_size, media, mask, receipt=receipt,
                                        on_preview=None if full_result else lambda preview: _publish_job_preview(row["id"], preview), **options)
    if derived:
        try:
            data = formats.finish_raster(data, payload["size"], output, metadata=payload)
            if output["format"] == "svg":
                provider.svg_dimensions(data)
        except (OSError, ValueError, RuntimeError, ImportError, Image.DecompressionBombError) as error:
            raise provider.ProviderError(502, "上游已出图，但本地转换未完成。请查看原任务，系统没有自动重试。",
                                         uncertain=True, request_id=receipt.get("requestId")) from error
    data, submitted, review = review_slide(database, model, payload, data, submitted)
    return data, submitted, receipt, review


def conversations(db, owner, method, body=None):
    if method == "GET":
        rows = db.execute("""SELECT id,title,updated FROM conversations
            WHERE owner=? AND length(id)=32
            ORDER BY updated DESC,rowid DESC LIMIT 100""", (owner,))
        return {"conversations": [dict(row) for row in rows]}
    identifier = uuid.uuid4().hex
    title = text(body.get("title", "新对话"), "会话名称", 100)
    db.execute("INSERT INTO conversations VALUES(?,?,?,?)", (identifier, owner, title, now()))
    return {"conversation": {"id": identifier, "title": title}}


def owned_conversation(db, owner, identifier):
    row = db.execute("SELECT id,title,updated FROM conversations WHERE id=? AND owner=?", (identifier, owner)).fetchone()
    if not row:
        raise CommercialError(404, "对话不存在。")
    return row


def conversation(db, owner, identifier, method):
    row = owned_conversation(db, owner, identifier)
    turns = db.execute("SELECT * FROM chat_turns WHERE conversation=? ORDER BY id", (identifier,)).fetchall()
    if method == "DELETE":
        if any(turn["status"] in ("running", "unknown") for turn in turns):
            raise CommercialError(409, "请等待对话结束或核对待确认请求。")
        db.execute("DELETE FROM conversations WHERE id=?", (identifier,))
        return {"ok": True}
    messages = []
    for turn in turns:
        user_message = {"role": "user", "text": turn["user_text"], "created": turn["created"], "turnId": turn["id"]}
        if turn["asset_ids"]:
            user_message["assetIds"] = json.loads(turn["asset_ids"])
        messages.append(user_message)
        if turn["reply"] or turn["web_search"]:
            message = {"role": "assistant", "text": turn["reply"], "modelName": turn["model_name"],
                       "created": turn["created"], "turnId": turn["id"]}
            if turn["web_search"]:
                message["webSearch"] = json.loads(turn["web_search"])
            messages.append(message)
    return {"conversation": dict(row), "messages": messages}


def existing_chat_reply(turn, labs_plan=False):
    if labs_plan and turn["status"] == "failed":
        raise CommercialError(422, "上次策划已明确失败，您可以重新发起。")
    if turn["status"] != "succeeded" and not (turn["status"] == "unknown" and turn["reply"]):
        raise CommercialError(409, "这条消息已提交，请刷新对话核对结果。")
    return turn["reply"]


def start_chat(db, owner, identifier, body, *, system=None, max_output=4096, label="AI 对话",
               include_history=False, extra_input=0, asset_ids=None, capability="text", context_history=None,
               search_planning=False, memory_scope=None, max_prompt=12000, labs_plan=False):
    row = owned_conversation(db, owner, identifier)
    prompt = text(body.get("text"), "消息", max_prompt)
    request = text(body.get("requestId"), "请求号", 80)
    existing = db.execute("SELECT * FROM chat_turns WHERE conversation=? AND request_id=?", (identifier, request)).fetchone()
    if existing:
        return None, existing_chat_reply(existing, labs_plan), existing
    if db.execute("SELECT 1 FROM chat_turns WHERE conversation=? AND status='running'", (identifier,)).fetchone():
        raise CommercialError(409, "请先等待上一条消息完成。")
    model = dict(provider.resolve(db, "chat", body.get("modelId"), capability))
    rates = model["tokenRates"]
    if not rates or body.get("tokenRates") != rates:
        raise CommercialError(409, "语言模型价格已更新，请重新确认后提交。")
    history = []
    if context_history is not None:
        history = chat_context.history_messages(context_history)
    elif system is None or include_history:
        previous = db.execute("""SELECT user_text,reply FROM chat_turns WHERE conversation=?
            AND (status='succeeded' OR (status='unknown' AND reply<>'')) ORDER BY id""", (identifier,)).fetchall()
        for turn in previous:
            history.extend([{"role": "user", "content": turn["user_text"]}, {"role": "assistant", "content": turn["reply"]}])
    memory_scope = memory_scope or chat_memory.scope_key(owner, identifier)
    if db.execute("SELECT 1 FROM chat_turns WHERE memory_scope=? AND status='running'", (memory_scope,)).fetchone():
        raise CommercialError(409, "本会话仍在回复或整理摘要，请等待完成。")
    try:
        memory = chat_memory.Plan(db, owner, identifier, memory_scope, model, system, history, prompt, extra_input, max_output)
        messages = memory.messages()
    except ValueError as error:
        raise CommercialError(400, str(error)) from error
    memory_input, memory_output = memory.reserve()
    input_budget = 64 + extra_input + memory_input
    if search_planning:
        input_budget += research_tools.PLANNER_INPUT_BUDGET
    budget = input_budget * rates["input"] + (max_output + memory_output + (research_tools.PLANNER_OUTPUT_BUDGET if search_planning else 0)) * rates["output"]
    if budget:
        carry = db.execute("SELECT remainder FROM chat_billing WHERE owner=?", (owner,)).fetchone()
        # A balance migrated from hundredths can contain whole units at the new precision.
        if carry and carry["remainder"] >= provider.TOKEN_UNIT:
            budget += carry["remainder"]
    reserve = (budget + provider.TOKEN_UNIT - 1) // provider.TOKEN_UNIT
    cursor = db.execute("""INSERT INTO chat_turns(conversation,request_id,user_text,model_name,price,status,created,token_rates,asset_ids,memory_scope)
        VALUES(?,?,?,?,?,'running',?,?,?,?)""",
        (identifier, request, prompt, model["name"], reserve, now(), json.dumps(rates), json.dumps(asset_ids) if asset_ids else None, memory_scope))
    turn_id = cursor.lastrowid
    change_points(db, owner, -reserve, "预留 · " + label, f"chat-reserve:{turn_id}")
    memory.save(db)
    model['_memory_plan'] = memory
    db.execute("UPDATE conversations SET updated=?,title=? WHERE id=?",
               (now(), prompt[:36] if row["title"] == "新对话" else row["title"], identifier))
    return model, messages, turn_id


def token_usage(value):
    if not isinstance(value, dict):
        return None
    inputs = value.get("input_tokens", value.get("prompt_tokens"))
    outputs = value.get("output_tokens", value.get("completion_tokens"))
    if any(type(number) is not int or not 0 <= number <= 100_000_000 for number in (inputs, outputs)):
        return None
    return {"input": inputs, "output": outputs}


def billing_view(turn):
    usage = json.loads(turn["token_usage"]) if turn["token_usage"] else None
    return {"status": turn["status"], "usage": usage,
            "charged": turn["price"] if turn["status"] == "succeeded" or (turn["status"] == "failed" and usage) else None}


def finish_chat(db, owner, turn_id, reply, status, receipt=None, label="AI 对话", *, reconcile=False, refund_all=False):
    row = db.execute("SELECT * FROM chat_turns WHERE id=? AND status=?", (turn_id, "unknown" if reconcile else "running")).fetchone()
    if not row:
        raise CommercialError(409, "语言任务状态已变化，请刷新。")
    receipt = receipt or {}
    usage = token_usage(receipt.get("usage"))
    auxiliary = [*(receipt.get('memoryCalls') or []), *([receipt['researchCall']] if receipt.get('researchCall') else [])]
    # Unknown usage in any paid call must not be hidden by a subsequent successful call.
    unresolved = any(call.get('uncertain') or (call.get('completed') and token_usage(call.get('usage')) is None) for call in auxiliary)
    if refund_all and status == "failed":
        unresolved = False
    elif unresolved:
        usage, status = None, 'unknown'
    else:
        for call in auxiliary:
            other = token_usage(call.get('usage')) if call.get('completed') else None
            if other is not None:
                if usage is not None:
                    usage = {key: usage[key] + other[key] for key in usage}
                elif status == 'failed':
                    usage = other
    rates = json.loads(row["token_rates"]) if row["token_rates"] else None
    reserved = row["price"]
    charged = reserved
    if status == "failed" and (usage is None or refund_all):
        charged = 0
        change_points(db, owner, reserved, "释放 · " + label, f"chat-release:{turn_id}")
    elif status in ("succeeded", "failed"):
        if usage is None and rates and any(rates.values()):
            status = "unknown"
        else:
            detail = label
            if rates:
                balance = db.execute("SELECT remainder FROM chat_billing WHERE owner=?", (owner,)).fetchone()
                remainder = balance["remainder"] if balance else 0
                total = sum(usage[key] * rates[key] for key in rates) if usage else 0
                charged = 0
                if total:
                    charged, remainder = divmod(total + remainder, provider.TOKEN_UNIT)
                if usage:
                    detail += f" · 输入 {usage['input']} / 输出 {usage['output']} Token"
            available = db.execute("SELECT points FROM users WHERE id=?", (owner,)).fetchone()["points"]
            if charged > reserved + available:
                status, charged = "unknown", reserved
            else:
                if rates:
                    db.execute("""INSERT INTO chat_billing(owner,remainder) VALUES(?,?)
                        ON CONFLICT(owner) DO UPDATE SET remainder=excluded.remainder""", (owner, remainder))
                change_points(db, owner, reserved - charged, "结算 · " + detail, f"chat-settle:{turn_id}")
    upstream_ids = [value for value in (*[call.get('requestId') for call in auxiliary], receipt.get('requestId')) if value]
    upstream_id = json.dumps(upstream_ids) if len(upstream_ids) > 1 else (upstream_ids[0] if upstream_ids else None)
    db.execute("""UPDATE chat_turns SET reply=?,status=?,price=?,token_usage=?,
                  upstream_id=COALESCE(?,upstream_id) WHERE id=?""",
               (reply, status, charged, json.dumps(usage) if usage else None, upstream_id, turn_id))
    result = billing_view(db.execute("SELECT * FROM chat_turns WHERE id=?", (turn_id,)).fetchone())
    if row["discard_reply"]:
        redact_ppt_conversation(db, owner, row["conversation"])
    return result


def redact_ppt_conversation(db, owner, identifier):
    db.execute("""UPDATE conversations SET title='已删除 PPT 项目' WHERE id=? AND owner=?""", (identifier, owner))
    # Keep blank turn rows so an SQLite rowid never reuses a settlement reference.
    db.execute("""UPDATE chat_turns SET discard_reply=1, user_text='', reply='', asset_ids=NULL, web_search=NULL
        WHERE conversation=? AND EXISTS (SELECT 1 FROM conversations WHERE id=? AND owner=?)""", (identifier, identifier, owner))
    db.execute("DELETE FROM conversation_memory WHERE conversation=? AND owner=?", (identifier, owner))


def resolve_unknown_chat(db, turn, owner, usage=None):
    if usage is not None and (not turn["token_rates"] or not token_usage(usage)):
        raise CommercialError(400, "请录入服务商确认的输入和输出 Token 数。")
    result = finish_chat(db, owner, turn["id"], turn["reply"], "succeeded" if usage is not None else "failed",
                         {"usage": usage}, reconcile=True)
    if result["status"] == "unknown":
        raise CommercialError(409, "可用积分不足，暂无法完成结算。")
    return result


def workbench_conversation(owner, label, session_id=""):
    key = f"{owner}:{label}"
    if session_id:
        key += f":{session_id}"
    return "workbench-" + hashlib.sha256(key.encode()).hexdigest()[:32]


def request_history(body):
    if 'history' not in body:
        return None  # Legacy clients keep their supplied transcript.
    try:
        return chat_context.validate_history(body['history'])
    except ValueError as error:
        raise CommercialError(400, str(error)) from error


def chat_task(database, owner, body, message, system, label, parse=None, *, max_output=4096, emit=None, ready=None,
              research=None, research_id="", on_evidence=None, research_instruction=web_search.PPT_INSTRUCTION,
              session_id="", image_uri=None, visual_references=(), context_history=None, on_memory=None, labs_plan=False):
    request = text(body.get("requestId"), "请求号", 80)
    identifier = workbench_conversation(owner, label, session_id)
    family = 'ppt' if label.startswith('PPT') else 'poster' if label.startswith('海报') else label
    memory_scope = chat_memory.scope_key(owner, identifier, family, session_id, body.get('researchId', '') if family == 'ppt' else '')
    with database() as db:
        db.execute("BEGIN IMMEDIATE")
        project_id = body.get("projectId", "") if family == 'ppt' else ""
        if project_id and not owned_ppt_project(db, owner, project_id, active=True):
            raise CommercialError(409, "PPT 项目已删除或归档。")
        db.execute("INSERT OR IGNORE INTO conversations VALUES(?,?,?,?)", (identifier, owner, label, now()))
        if project_id:
            db.execute("INSERT OR IGNORE INTO creative_project_chats(project_id,conversation_id) VALUES(?,?)",
                       (project_id, identifier))
        extra_input = (web_search.MAX_CONTEXT_TOKENS if research else 0) + (2048 if image_uri else 0)
        if visual_references:
            extra_input += min(len(visual_references[1]), ecommerce.MAX_VISION_REFERENCES) * ecommerce.VISION_TOKEN_BUDGET
        model, previous, turn = start_chat(db, owner, identifier, {**body, "requestId": request, "text": message},
                                           system=system, max_output=max_output, label=label,
                                           extra_input=extra_input, capability="vision" if image_uri or (labs_plan and visual_references) else "text",
                                           context_history=context_history, search_planning=isinstance(research, research_tools.Research),
                                           memory_scope=memory_scope, max_prompt=MAX_WORKBENCH_PROMPT_CHARS, labs_plan=labs_plan)
    if ready is not None:
        ready()
    if not model:
        if emit is not None:
            emit(previous)
        evidence = json.loads(turn["web_search"]) if turn["web_search"] else None
        if evidence:
            evidence.pop("researchId", None)
            if on_evidence is not None:
                on_evidence(evidence)
        result = json.loads(previous) if labs_plan else (parse(previous) if parse else previous)
        return result, billing_view(turn), evidence, turn["id"]
    receipt = {}
    chunks = []
    evidence = None
    try:
        previous = chat_memory.prepare(database, model, turn, receipt, on_memory) or previous
        if image_uri:
            previous[-1]["content"] = [{"type": "text", "text": message},
                                       {"type": "image_url", "image_url": {"url": image_uri}}]
        if research:
            if isinstance(research, research_tools.Research):
                research.prepare(model, receipt)
            researched = research()
        else:
            researched = None
        if researched is not None:
            evidence = web_search.bounded_evidence(researched)
            with database() as db:
                db.execute("UPDATE chat_turns SET web_search=? WHERE id=?",
                           (json.dumps({**evidence, "researchId": research_id}, ensure_ascii=False), turn))
            previous = web_search.add_context(previous, evidence, research_instruction)
            if on_evidence is not None:
                on_evidence(evidence)
        if visual_references and "vision" in model["capabilities"]:
            store, references = visual_references
            previous = ecommerce.attach_reference_images(previous, store, references)
            if labs_plan:
                content = previous[-1]["content"]
                included = sum(item.get("type") == "image_url" for item in content) if isinstance(content, list) else 0
                if included != len(references):
                    raise CommercialError(422, "部分参考图无法读取，请重新选择后再提交。")
        streaming = emit is not None and "stream" in model["capabilities"]
        reply = provider.chat(model, previous, stream=streaming, receipt=receipt, max_output=max_output)
        if streaming:
            with closing(reply):
                for chunk in reply:
                    chunks.append(chunk)
                    emit(chunk)
            reply = "".join(chunks)
        elif emit is not None:
            emit(reply)
    except CommercialError as error:
        with database() as db:
            db.execute("BEGIN IMMEDIATE")
            error.billing = finish_chat(db, owner, turn, "", "failed", receipt, label)
        raise
    except provider.ProviderError as error:
        with database() as db:
            db.execute("BEGIN IMMEDIATE")
            receipt.setdefault("requestId", error.request_id)
            error.billing = finish_chat(db, owner, turn, "", "unknown" if error.uncertain else "failed", receipt, label)
        raise
    except Exception:
        with database() as db:
            db.execute("BEGIN IMMEDIATE")
            finish_chat(db, owner, turn, "", "unknown", receipt, label)
        raise
    try:
        if labs_plan and (not isinstance(reply, str) or not reply.strip()):
            raise CommercialError(422, "模型未返回策划内容，请重新发起或更换模型。")
        result = parse(reply) if parse else reply
    except Exception as error:
        failure = error if isinstance(error, CommercialError) else CommercialError(422, "模型回复格式不正确，请重新发起或更换模型。")
        with database() as db:
            db.execute("BEGIN IMMEDIATE")
            failure.billing = finish_chat(db, owner, turn, "", "failed", receipt, label, refund_all=True)
        if failure is error:
            raise
        raise failure from error
    with database() as db:
        db.execute("BEGIN IMMEDIATE")
        # Save the delivered plan with its original sources, so a retry needs no model or web access.
        saved_reply = json.dumps(result, ensure_ascii=False) if labs_plan else reply
        billing = finish_chat(db, owner, turn, saved_reply, "succeeded", receipt, label)
    return result, billing, evidence, turn


POSTER_FORMATS = frozenset("main story feed portrait square product landscape wide cover banner header print".split())
POSTER_STYLE_KEYS = frozenset("campaign minimal lifestyle studio detail festival".split())
POSTER_BATCH_STRATEGIES = {
    "explore": "AI 智能多维探索：每张海报从截然不同的营销切入点与视觉构图展开（如场景氛围大片、多屏/细节功能总览、痛点强共鸣、极简大字吸睛、社群裂变/行动号召、反差创意等），让用户一次性看到多种不同路子。",
    "styles": "同文案·多风格比稿：各张海报围绕同一核心主标题与卖点，但分别采用迥异的商业视觉风格与光影配色（如爆款大促、极简杂志、温馨生活、高级棚拍、科技质感、东方国潮等），方便用户横向选定画风。",
    "selling_points": "同风格·多卖点套图：整套海报保持统一的视觉调性、配色与版式语言，适合系列宣发或九宫格连发；但每张海报聚焦一个不同的功能亮点、使用场景或产品页面截图。",
    "custom": "自由定制：严格按用户要求拆分和编排每张海报的内容、风格与素材搭配。",
}
MAX_POSTER_REFERENCES = 12


def poster_reference_assets(db, owner, body):
    identifiers = body.get("assetIds", [])
    if (not isinstance(identifiers, list) or len(identifiers) > MAX_POSTER_REFERENCES
            or any(not isinstance(item, str) for item in identifiers) or len(set(identifiers)) != len(identifiers)):
        raise CommercialError(400, f"海报参考图最多支持 {MAX_POSTER_REFERENCES} 张，且不能重复。")
    product = body.get("productId")
    if product is not None and product not in identifiers:
        raise CommercialError(400, "产品主图应包含在参考素材中。")
    notes = body.get("refNotes") if isinstance(body.get("refNotes"), dict) else {}
    badge_id = body.get("badgeAssetId") if isinstance(body.get("badgeAssetId"), str) else ""
    result = []
    for index, item in enumerate(identifiers, 1):
        role_note = text(str(notes.get(item, "")), "素材备注", 30, 0) if notes.get(item) else ""
        if item == badge_id:
            role = "品牌角标/二维码素材（需自然融合）"
        elif role_note:
            role = role_note
        elif item == product:
            role = "产品主图"
        else:
            role = "产品/参考素材" if "productId" in body else "用途待确认"
        result.append((f"图{index}（{role}）", owned_asset(db, owner, item, image_only=True)))
    return result


def poster_document_context(db, assets_dir, owner, body):
    doc_ids = body.get("docIds", [])
    if not doc_ids:
        return []
    if (not isinstance(doc_ids, list) or len(doc_ids) > 6
            or any(not isinstance(item, str) for item in doc_ids) or len(set(doc_ids)) != len(doc_ids)):
        raise CommercialError(400, "海报参考文档最多支持 6 份，且不能重复。")
    extracted = []
    budget = 6000
    for identifier in doc_ids:
        asset = owned_asset(db, owner, identifier, image_only=False)
        file_path = assets_dir / asset["path"]
        if not file_path.is_file():
            continue
        try:
            sources = ppt_documents.extract_document(asset["name"], file_path.read_bytes())
        except ppt_documents.DocumentError as error:
            raise CommercialError(400, str(error)) from error
        merged = "\n".join(item.get("text", "") for item in sources if item.get("text")).strip()
        if not merged:
            merged = f"（文档「{asset['name']}」主要为视觉示例页面，共 {len(sources)} 节）"
        excerpt = merged[:max(400, budget // max(1, len(doc_ids)))]
        extracted.append({"文件名": asset["name"], "内容摘要": excerpt})
    return extracted


def poster_batch_plan_result(reply, *, count, asset_count, default_format="feed"):
    raw = _extract_json_payload(reply, (dict, list))
    if isinstance(raw, list):
        summary = ""
        cards_raw = raw
    elif isinstance(raw, dict):
        summary = text(raw.get("summary", ""), "策划总结", 400, 0) if isinstance(raw.get("summary"), str) else ""
        cards_raw = raw.get("cards") if isinstance(raw.get("cards"), list) else raw.get("items")
    else:
        raise CommercialError(422, "AI 返回的套图策划格式无法识别，请重试。")
    if not isinstance(cards_raw, list) or not cards_raw:
        raise CommercialError(422, "AI 未返回有效的海报提案卡片，请重试。")
    fallback_format = default_format if default_format in POSTER_FORMATS else "feed"
    cards = []
    for idx, item in enumerate(cards_raw[:max(1, count)], 1):
        if not isinstance(item, dict):
            continue
        angle = text(str(item.get("angle") or item.get("tag") or f"方向 {idx}"), "创意维度", 28, 0) or f"方向 {idx}"
        title = text(str(item.get("title") or ""), "主标题", 36, 0)
        subtitle = text(str(item.get("subtitle") or ""), "副标题", 64, 0)
        badge = text(str(item.get("badge") or item.get("date") or ""), "角标", 32, 0)
        style_key = str(item.get("styleKey") or item.get("style") or "campaign").strip()
        if style_key not in POSTER_STYLE_KEYS:
            style_key = "campaign"
        fmt = str(item.get("formatId") or item.get("format") or fallback_format).strip()
        if fmt not in POSTER_FORMATS:
            fmt = fallback_format
        raw_indexes = item.get("imageIndexes")
        selected = []
        if isinstance(raw_indexes, list) and asset_count > 0:
            for num in raw_indexes:
                try:
                    n = int(num)
                except (TypeError, ValueError):
                    continue
                if 1 <= n <= asset_count and n not in selected:
                    selected.append(n)
        if not selected and asset_count > 0:
            selected = [((idx - 1) % asset_count) + 1]
        prompt = text(str(item.get("prompt") or ""), "画面构图描述", 2000, 0)
        if not prompt and not title:
            continue
        cards.append({
            "angle": angle,
            "title": title,
            "subtitle": subtitle,
            "badge": badge,
            "styleKey": style_key,
            "formatId": fmt,
            "imageIndexes": selected,
            "prompt": prompt or f"围绕「{title}」打造极具视觉冲击力的商业宣传海报，突出参考图主体与高级平面排版。",
        })
    if not cards:
        raise CommercialError(422, "AI 未生成可用的海报方案，请重试。")
    return {"summary": summary, "cards": cards}


def parse_json_object(raw):
    if isinstance(raw, dict):
        return raw
    return _extract_json_payload(raw, (dict,))


def poster_advisor_message(db, owner, body, *, references=None):
    data = {
        "本轮需求": text(body.get("message", ""), "本轮需求", 2000, 0),
        "已确认沟通": '' if 'history' in body else text(body.get("transcript", ""), "沟通记录", 5000, 0),
        "活动标题": text(body.get("title", ""), "活动标题", 80, 0),
        "活动副标题": text(body.get("subtitle", ""), "活动副标题", 160, 0),
        "活动时间": text(body.get("date", ""), "活动时间", 32, 0),
        "画面描述": text(body.get("prompt", ""), "画面描述", 3000, 0),
    }
    history = request_history(body)
    if not (data["本轮需求"] or data["已确认沟通"] or any(turn['question'].strip() for turn in history or [])):
        raise CommercialError(400, "请先描述海报用途。")
    if references is None:
        references = poster_reference_assets(db, owner, body)
    data["图片附件"] = [{"用途": role, "名称": asset["name"]} for role, asset in references]
    formats = body.get("formats", [])
    if not isinstance(formats, list) or len(formats) > 12 or any(not isinstance(item, str) or item not in POSTER_FORMATS for item in formats):
        raise CommercialError(400, "海报尺寸格式无效。")
    data["当前勾选"] = formats
    catalog = body.get("catalog", [])
    if not isinstance(catalog, list) or len(catalog) > 12:
        raise CommercialError(400, "海报尺寸目录无效。")
    data["尺寸目录"] = [
        {"id": item["id"], "名称": text(item.get("label"), "尺寸名称", 24), "像素": text(item.get("size"), "尺寸", 24)}
        for item in catalog if isinstance(item, dict) and isinstance(item.get("id"), str) and item["id"] in POSTER_FORMATS
    ]
    return json.dumps(data, ensure_ascii=False)


_POSTER_RESEARCH_NOTE = re.compile(
    r"联网(?:资料|结果|搜索|核实)|外部资料|检索(?:资料|结果|来源|发现)|"
    r"(?:参考|资料|引用|信息|数据)来源|(?:来源|出处)\s*[：:]|参考(?:链接|文献)|"
    r"(?:报道|官网|网页|搜索摘要|公开资料)(?:中|里)?(?:显示|称|提到|提及|指出|披露)|"
    r"尚未(?:核实|证实|确认)|(?:未|无法)(?:核实|证实|确认)(?:具体|该|品牌|型号|规格|参数|价格)|"
    r"(?:仅|只)(?:供|作|作为)(?:选品线索|事实线索)|正式(?:制作|发布|投放)前(?:需|请)|"
    r"https?://|[\[［【]\s*\d+(?:\s*[,，、–-]\s*\d+)*\s*[\]］】]",
    re.IGNORECASE,
)
_POSTER_PROMPT_BREAK = re.compile(r'“[^”\n]*”|「[^」\n]*」|『[^』\n]*』|"[^"\n]*"|(?P<boundary>[。！？；\n]|[.!?;](?=\s|$))')


def clean_poster_advisor_prompt(prompt):
    # Generated prompts may carry notes from the preceding conversation. Keep the visual directions.
    boundaries = [match.end() for match in _POSTER_PROMPT_BREAK.finditer(prompt) if match.lastgroup == "boundary"]
    segments = (prompt[start:end] for start, end in zip([0, *boundaries], [*boundaries, len(prompt)]))
    return "".join(segment for segment in segments if not _POSTER_RESEARCH_NOTE.search(
        _POSTER_PROMPT_BREAK.sub(lambda match: match[0] if match.lastgroup == "boundary" else "", segment)
    )).strip()


def _extract_json_payload(reply, expected=(list, dict), *, unwrap_keys=()):
    """Extract JSON from plain text, fenced blocks, or replies with extra prose."""
    if not isinstance(reply, str) or not reply.strip():
        raise ValueError("empty json payload")
    cleaned = reply.strip()
    candidates = []
    if cleaned.startswith("```"):
        candidates.append(re.sub(r"^```(?:json)?\s*|\s*```$", "", cleaned, flags=re.IGNORECASE).strip())
    candidates.append(cleaned)
    for match in re.finditer(r"```(?:json)?\s*([\s\S]*?)```", cleaned, flags=re.IGNORECASE):
        block = match.group(1).strip()
        if block:
            candidates.append(block)

    def _accept(value):
        if isinstance(value, expected):
            return value
        if list in expected and isinstance(value, dict):
            for key in unwrap_keys:
                if isinstance(value.get(key), list):
                    return value[key]
        return None

    for candidate in candidates:
        for attempt in (candidate, re.sub(r",\s*([}\]])", r"\1", candidate)):
            try:
                raw = json.loads(attempt)
            except ValueError:
                continue
            parsed = _accept(raw)
            if parsed is not None:
                return parsed
            # Pure JSON of an incompatible top-level shape (e.g. a list when a dict is required).
            if candidate == cleaned:
                raise ValueError("unexpected json root type")
            break

    decoder = json.JSONDecoder()
    openers = tuple(ch for ch, kind in (("[", list), ("{", dict))
                    if kind in expected or (ch == "{" and list in expected and unwrap_keys))
    for index, char in enumerate(cleaned):
        if char not in openers:
            continue
        snippet = cleaned[index:]
        for attempt in (snippet, re.sub(r",\s*([}\]])", r"\1", snippet)):
            try:
                value, _ = decoder.raw_decode(attempt)
            except ValueError:
                continue
            parsed = _accept(value)
            if parsed is not None:
                return parsed
    raise ValueError("no matching json payload")


def poster_advisor_result(reply):
    try:
        value = _extract_json_payload(reply, (dict,))
        if not isinstance(value, dict) or not isinstance(value.get("formats"), list):
            raise ValueError
        formats = list(dict.fromkeys(item for item in value["formats"] if isinstance(item, str) and item in POSTER_FORMATS))
        prompt = clean_poster_advisor_prompt(text(value.get("prompt"), "海报生图提示词", 4500))
        if not prompt:
            raise ValueError
        return {"prompt": prompt, "formats": formats, "promptVersion": 2}
    except (ValueError, TypeError, CommercialError) as error:
        raise CommercialError(422, "AI 返回的海报方案无法识别，请重新整理或更换模型。") from error


def outline_page_object(row):
    """Expose named fields to the model/API. Older rows may end in a section number."""
    page = dict(zip(("title", "detail", "layout", "chapter"), row))
    if len(row) > 4 and isinstance(row[4], dict):
        page.update({key: row[4][key] for key in ("keyTakeaway", "visualPlan") if key in row[4]})
    return page


def _outline_metadata(item):
    def clean(value, label, limit):
        return documents._clean_text(text(value, label, limit, 0)).strip()

    meta = {}
    if item.get("keyTakeaway") is not None:
        takeaway = clean(item["keyTakeaway"], "本页结论", 300)
        if takeaway:
            meta["keyTakeaway"] = takeaway
    plan = item.get("visualPlan")
    if plan is None:
        return meta
    if not isinstance(plan, dict):
        raise ValueError
    visual = {}
    for key, limit in (("diagramType", 160), ("composition", 600), ("emphasis", 600)):
        if plan.get(key) is not None:
            value = clean(plan[key], key, limit)
            if value:
                visual[key] = value
    if plan.get("nodes") is not None:
        nodes = plan["nodes"]
        if not isinstance(nodes, list) or len(nodes) > 12:
            raise ValueError
        values = [clean(node, "图示节点", 300) for node in nodes]
        if any(values):
            visual["nodes"] = [value for value in values if value]
    if visual:
        meta["visualPlan"] = visual
    return meta


def _outline_row(item, include_citations, previous=None):
    source = item if isinstance(item, list) else previous
    if isinstance(item, list):
        if not 2 <= len(item) <= 6:
            raise ValueError
        item = outline_page_object(item)
    if not isinstance(item, dict):
        raise ValueError
    if previous is not None:
        old = outline_page_object(previous)
        item = {**{key: old[key] for key in ("chapter", "keyTakeaway", "visualPlan") if key in old}, **item}
        if isinstance(old.get("visualPlan"), dict) and isinstance(item.get("visualPlan"), dict):
            item["visualPlan"] = {**old["visualPlan"], **item["visualPlan"]}

    title, detail = text(item["title"], "页标题", 120), text(item["detail"], "页内容", 2000, 0)
    if not include_citations:
        title = ppt_brief.without_slide_citations(title)
        detail = ppt_brief.without_slide_citations(detail)
    title = documents._clean_text(title)
    if not title.strip():
        raise ValueError
    row = [title, documents._clean_text(detail)]
    if "layout" in item:
        if not isinstance(item["layout"], str) or item["layout"] not in ppt_documents.LAYOUTS:
            raise ValueError
        row.append(item["layout"])
    meta = _outline_metadata(item)
    # A legacy stored row may have its section number after the chapter.
    number = None
    if source is not None and len(source) > 4:
        if not isinstance(source[4], dict):
            number = source[4]
        elif len(source) > 5:
            number = source[5]
        if number is not None and not (type(number) is int or isinstance(number, str) and len(number) <= 60):
            raise ValueError
    has_chapter_slot = source is not None and len(source) > 3
    if meta or item.get("chapter") or has_chapter_slot:
        if len(row) == 2:
            row.append("points")
        row.append(text(item.get("chapter") or "", "章节名", 60, 0))
    if meta:
        row.append(meta)
    if number is not None:
        row.append(number)
    return row


def outline_result(reply, *, max_pages=24, include_agenda=False, include_citations=True):
    try:
        pages = _extract_json_payload(reply, (list,), unwrap_keys=("slides", "pages", "outline"))
        if not isinstance(pages, list) or not 1 <= len(pages) <= max_pages:
            raise ValueError
        result = [_outline_row(item, include_citations) for item in pages]
        if include_agenda:
            agenda = next((page for page in result if (len(page) > 2 and page[2] == "agenda") or
                           page[0].strip().casefold() in {"目录", "内容提要", "议程", "汇报提纲", "agenda", "table of contents"}), None)
            if agenda:
                agenda[2:3] = ["agenda"]
            else:
                has_cover = (len(result[0]) < 3 or result[0][2] == "cover")
                headings = [page[0] for page in result[int(has_cover):] if len(page) < 3 or page[2] != "closing"]
                if headings:
                    if len(result) >= max_pages:
                        raise ValueError
                    detail = "\n".join(f"{index}. {title}" for index, title in enumerate(headings[:12], 1))
                    result.insert(int(has_cover), ["目录", detail, "agenda"])
        return result
    except (ValueError, KeyError, TypeError, CommercialError) as error:
        raise CommercialError(422, "AI 返回的大纲不完整或格式不正确，未保存半份结果。请减少页数或每页字数后重试，也可更换模型。") from error


def _set_row_layout(row, kind):
    if len(row) > 2:
        row[2] = kind
    else:
        row.append(kind)


def planned_outline_result(reply, options, *, include_citations):
    rows = outline_result(reply, max_pages=26, include_citations=include_citations)
    if not include_citations:
        rows = [row for row in rows if row[0].casefold() not in {
            "来源", "参考来源", "参考资料", "参考文献", "参考链接", "references", "sources"
        }]
    layout = lambda row: row[2] if len(row) > 2 else None
    rows = [row for row in rows if layout(row) != "agenda"]
    if not rows:
        raise CommercialError(422, "AI 返回的页序或页数不符合要求，请重新生成大纲。")

    # Normalize cover slide to position 0 and demote any duplicate covers.
    cover_idx = next((i for i, row in enumerate(rows) if layout(row) == "cover"), None)
    if cover_idx is None:
        if layout(rows[0]) not in {"section", "closing"} and len(rows) >= 2:
            _set_row_layout(rows[0], "cover")
        else:
            rows.insert(0, [rows[0][0], "", "cover"])
    elif cover_idx > 0:
        rows.insert(0, rows.pop(cover_idx))
    for row in rows[1:]:
        if layout(row) == "cover":
            _set_row_layout(row, "points")

    # Normalize closing slide to the final position and demote any middle closings.
    closing_idx = next((i for i in range(len(rows) - 1, 0, -1) if layout(rows[i]) == "closing"), None)
    if closing_idx is None:
        rows.append(["感谢聆听", "欢迎交流与指正", "closing"])
    elif closing_idx < len(rows) - 1:
        rows.append(rows.pop(closing_idx))
    for row in rows[1:-1]:
        if layout(row) == "closing":
            _set_row_layout(row, "points")

    # Ensure every middle slide has a concrete layout.
    for row in rows[1:-1]:
        if layout(row) is None:
            _set_row_layout(row, "points")

    body_pages = [row for row in rows[1:-1] if layout(row) != "section"]
    if options["sections"]:
        if not body_pages:
            raise CommercialError(422, "章节页后需要有对应的正文页。AI 返回的章节安排不完整，请重新生成大纲。")
        middle = []
        for row in rows[1:-1]:
            if layout(row) == "section":
                row[0] = re.sub(r"^(?:第\s*\d+\s*章\s*|\d{1,2}\s*[.、|｜:：]\s*|0\d\s+)", "", row[0]).strip() or row[0]
                row[1] = ""
                if middle and layout(middle[-1]) == "section":
                    middle[-1] = row
                else:
                    middle.append(row)
            else:
                middle.append(row)
        while middle and layout(middle[-1]) == "section":
            middle.pop()
        if not middle or layout(middle[0]) != "section":
            first_body = middle[0]
            chapter = first_body[3] if len(first_body) > 3 and first_body[3] else first_body[0]
            middle.insert(0, [chapter, "", "section"])
        rows = [rows[0], *middle, rows[-1]]
    else:
        normalized_middle = []
        for row in rows[1:-1]:
            if layout(row) == "section":
                if row[1].strip():
                    _set_row_layout(row, "points")
                    normalized_middle.append(row)
            else:
                normalized_middle.append(row)
        if not normalized_middle and not any(layout(row) not in {"cover", "closing", "section", "agenda"} for row in rows):
            raise CommercialError(422, "AI 返回的大纲缺少正文页，请重新生成大纲。")
        rows = [rows[0], *normalized_middle, rows[-1]]

    if options["agenda"]:
        rows.insert(1, ["目录", "", "agenda"])

    # Trim overflow cleanly to max 24 slides while preserving cover, agenda, section validity, and closing.
    while len(rows) > 24:
        removed = False
        for idx in range(len(rows) - 2, 0, -1):
            if layout(rows[idx]) not in {"cover", "agenda", "section", "closing"}:
                rows.pop(idx)
                if idx - 1 >= 1 and layout(rows[idx - 1]) == "section" and layout(rows[idx]) in {"section", "closing"}:
                    rows.pop(idx - 1)
                removed = True
                break
        if not removed:
            break

    if not 2 <= len(rows) <= 24 or layout(rows[0]) != "cover" or layout(rows[-1]) != "closing" or any(
            layout(row) in {"cover", "closing"} for row in rows[1:-1]):
        raise CommercialError(422, "AI 返回的页序或页数不符合要求，请重新生成大纲。")
    return rows


def focused_outline_result(reply, page, *, include_citations=True, previous_slide=None):
    try:
        result = _extract_json_payload(reply, (dict,))
        explanation = text(result["reply"], "修改说明", 2000)
        slide = result["slide"]
        if slide is not None and (not isinstance(slide, dict) or "layout" not in slide):
            raise ValueError
        changes = []
        if slide is not None:
            changes.append({"op": "update", "page": page,
                            "slide": _outline_row(slide, include_citations, previous_slide)})
        return {"reply": explanation, "changes": changes}
    except (AttributeError, ValueError, KeyError, TypeError, CommercialError) as error:
        raise CommercialError(422, "AI 未返回完整的单页改稿。原大纲已保留，请重试。") from error


def outline_changes(reply, page_count, *, target_page=None, include_citations=True, previous_rows=None):
    """Validate edits against original page numbers and keep the rest out of the model response."""
    try:
        changes = _extract_json_payload(reply, (list,), unwrap_keys=("changes", "ops", "operations"))
        if not isinstance(changes, list) or len(changes) > 2 * ppt_documents.MAX_OUTPUT_SLIDES:
            raise ValueError
        affected = set()
        total = page_count
        result = []
        for change in changes:
            op = change["op"]
            if op not in ("update", "insert", "delete", "move"):
                raise ValueError
            if target_page is not None and (op != "update" or change.get("page") != target_page):
                raise CommercialError(422, "AI 提议改动其他页面。跨页调整或增删请切换到「整稿沟通」。")
            item = {"op": op}
            if op != "insert":
                page = change["page"]
                if type(page) is not int or not 1 <= page <= page_count or page in affected:
                    raise ValueError
                affected.add(page)
                item["page"] = page
            if op in ("insert", "move"):
                after = change["after"]
                if type(after) is not int or not 0 <= after <= page_count or after == item.get("page"):
                    raise ValueError
                item["after"] = after
            if op in ("insert", "update"):
                if not isinstance(change["slide"], dict) or "layout" not in change["slide"]:
                    raise ValueError
                previous = previous_rows[page - 1] if op == "update" and previous_rows is not None else None
                try:
                    item["slide"] = _outline_row(change["slide"], include_citations, previous)
                except CommercialError as error:
                    raise ValueError from error
            total += (op == "insert") - (op == "delete")
            result.append(item)
        if not 1 <= total <= ppt_documents.MAX_OUTPUT_SLIDES:
            raise ValueError
        moves = {item["page"]: item["after"] for item in result if item["op"] == "move"}
        for page in moves:
            visited = set()
            while page in moves:
                if page in visited:
                    raise ValueError
                visited.add(page)
                page = moves[page]
        return result
    except CommercialError:
        raise
    except (AttributeError, ValueError, KeyError, TypeError) as error:
        raise CommercialError(422, "AI 返回的页面改动无效，当前大纲已保留。请指定需要调整的页码后重试。") from error


def export_ppt(db, store, owner, payload, *, image_only_pages=None, review_pages=None, export_metadata=None):
    if not isinstance(payload, dict):
        raise CommercialError(400, "导出参数格式无效。")
    if payload.get("format") == "native":
        return ppt_documents.export_native(payload.get("slides"), payload.get("template"), metadata=export_metadata)
    mode = payload.get("format")
    if mode not in (None, "image", "editable"):
        raise CommercialError(400, "请选择原生可编辑版、原图版或图片文字可编辑版。")
    editable = mode == "editable" if mode else payload.get("editable") is True
    if mode and "editable" in payload and payload["editable"] is not editable:
        raise CommercialError(400, "导出格式与文字编辑设置不一致，请重新选择导出方式。")
    auto = editable and payload.get("auto", mode == "editable") is True
    pages = payload.get("slides")
    if not isinstance(pages, list) or not 1 <= len(pages) <= documents.MAX_EXPORT_SLIDES:
        raise CommercialError(400, f"请选择 1 至 {documents.MAX_EXPORT_SLIDES} 张幻灯片。")
    slides = []
    for page in pages:
        if not isinstance(page, dict):
            raise CommercialError(400, "幻灯片参数格式无效。")
        asset = owned_asset(db, owner, page.get("assetId"), True)
        slides.append({"image": store.read(asset["id"]), "title": page.get("title", ""),
                       "textboxes": page.get("textboxes", []) if editable else [],
                       "preserveImage": page.get("preserveImage") is True})
    if export_metadata is not None:
        export_metadata.update(mode="editable" if editable else "image",
                               inputSlides=len(pages), slides=len(pages), continuedSlides=0)
    allow_image = payload.get("fallbackToImage") is True
    content = documents.export_presentation(slides, auto=auto, image_only_pages=image_only_pages,
                                            review_pages=review_pages, fallback_to_image=allow_image)
    if editable and not auto:
        unmarked = [i for i, slide in enumerate(slides, 1) if slide["preserveImage"] or not slide["textboxes"]]
        if len(unmarked) == len(slides) and not allow_image:
            raise documents.DocumentError("没有可编辑文字。请先圈选文字，或选择自动识别。")
        if image_only_pages is not None:
            image_only_pages.extend(unmarked)
    return content


def disposition(name):
    return "attachment; filename*=UTF-8''" + quote(name, safe="")
