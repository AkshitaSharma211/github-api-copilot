

# agent_graph.py
from typing import TypedDict, Literal
from groq import Groq

groq_client = Groq(api_key="YOUR_KEY")  # reuse whatever key you already use in generate.py


class AgentState(TypedDict):
    query: str
    decision: Literal["retrieve", "api_call", ""]
    context: str
    answer: str


def router_node(state: AgentState) -> AgentState:
    query = state["query"]

    prompt = f"""Decide how to answer this query about GitHub's API/docs.

- "retrieve": query asks how something works, what something means, or general conceptual/reference info (stable, doesn't change over time)
- "api_call": query asks for CURRENT live data about a specific repo — current issue count, current stars, latest commit, latest release (changes over time)

Query: {query}

Respond with ONLY one word: retrieve or api_call"""

    response = groq_client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[{"role": "user", "content": prompt}],
        temperature=0,
    )
    decision_raw = response.choices[0].message.content.strip().lower()
    decision = "api_call" if "api_call" in decision_raw else "retrieve"

    return {**state, "decision": decision}