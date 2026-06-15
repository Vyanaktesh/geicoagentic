"""FNOL question script used by the conversational intake turn loop.

The intake node in the graph assumes FNOL is complete; this script drives the
turn-by-turn collection that the /message endpoint walks through before the
graph auto-routes.
"""

FNOL_QUESTIONS = [
    {"key": "what",     "q": "Hi, I'm your GEICO Claims Assistant. I'm sorry you've had an incident — what happened?"},
    {"key": "when",     "q": "Thanks. When did this happen (date and time)?"},
    {"key": "where",    "q": "And where did it happen?"},
    {"key": "injuries", "q": "Was anyone injured?"},
    {"key": "other",    "q": "Was another vehicle involved?"},
    {"key": "drivable", "q": "Is your car still drivable?"},
    {"key": "damage",   "q": "Please describe the damage."},
    {"key": "areas",    "q": "Which areas of the vehicle are affected?"},
    {"key": "method",   "q": "How would you like your estimate — by photo upload, or an in-person inspection?"},
    {"key": "photos",   "q": "Great — please upload photos of the damage and I'll get your estimate started.", "upload": True},
]
