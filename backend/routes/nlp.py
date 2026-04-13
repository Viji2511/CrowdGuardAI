from fastapi import APIRouter
from nlp_engine import query_nlp

router = APIRouter()

@router.post("/query")
async def nlp_query(data: dict):
    from main import current_zone_data
    question = data.get("query", "")
    result = await query_nlp(question, current_zone_data)
    return result