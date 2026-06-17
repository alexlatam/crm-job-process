# Import all models so Alembic autogenerate detects them.
from app.models.company import Company  # noqa: F401
from app.models.application import Application  # noqa: F401
from app.models.interaction import Interaction  # noqa: F401
from app.models.offer import Offer  # noqa: F401
from app.models.decision import Decision  # noqa: F401
from app.models.reminder import Reminder  # noqa: F401
from app.models.note import Note  # noqa: F401
from app.models.study import StudyTopic, StudySubtopic, StudyConcept  # noqa: F401
