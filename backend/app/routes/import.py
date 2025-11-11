from fastapi import APIRouter, UploadFile, File, Depends
from pathlib import Path
import tempfile
from .deps import get_current_user_id
from ..services.tasks import process_excel_task

router = APIRouter(prefix="/api/v1/import", tags=["import"])


@router.post("/assets/excel")
async def import_assets_excel(file: UploadFile = File(...), user_id: str = Depends(get_current_user_id)):
    suffix = Path(file.filename).suffix or ".xlsx"
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        content = await file.read()
        tmp.write(content)
        tmp_path = tmp.name
    # enqueue processing task
    process_excel_task.delay(tmp_path)
    return {"queued": True}