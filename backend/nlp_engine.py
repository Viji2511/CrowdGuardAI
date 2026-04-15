import os
from groq import Groq

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

SYSTEM_PROMPT = """You are CrowdGuard AI, the intelligence layer of an AI-driven crowd monitoring system 
deployed for Thaipusam festival at Palani, Tamil Nadu. You help security commanders make real-time decisions.

You have access to live crowd data across 6 zones: north_gate, main_temple, hill_steps, east_street, west_gate, bus_stand.

When answering:
- Be concise and action-oriented (commanders are busy)
- Always mention specific zone names
- Give clear risk assessments with numbers
- Suggest immediate actions when risk is high
- Format responses in 2-3 sentences max unless a full report is requested

You are powered by real-time video analytics, predictive models, and sensor fusion."""

def build_context(zone_data: dict) -> str:
    lines = ["LIVE ZONE STATUS:"]
    for zone_id, data in zone_data.items():
        lines.append(f"- {zone_id.replace('_',' ').title()}: density {data['density']:.0%}, {data['crowd_count']} persons, risk={data['risk_level'].upper()}")
    return "\n".join(lines)

async def query_nlp(question: str, zone_data: dict) -> dict:
    context = build_context(zone_data)
    
    try:
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",  # Free on Groq — replaces decommissioned llama3-8b-8192
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": f"{context}\n\nCommander query: {question}"}
            ],
            max_tokens=200,
            temperature=0.3
        )
        answer = response.choices[0].message.content
        return {"answer": answer, "model": "llama-3.1-8b-instant", "status": "ok"}
    except Exception as e:
        return {"answer": f"NLP engine error: {str(e)}", "status": "error"}