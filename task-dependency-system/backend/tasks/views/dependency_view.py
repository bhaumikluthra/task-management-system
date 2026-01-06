import logging
from rest_framework.viewsets import ModelViewSet
from tasks.models import Dependency
from tasks.serializers import DependencySerializer

logger = logging.getLogger("tasks.views.dependency")


class DependencyViewSet(ModelViewSet):
    queryset = Dependency.objects.all()
    serializer_class = DependencySerializer

    def list(self, request, *args, **kwargs):
        logger.info("Fetching all dependencies")
        response = super().list(request, *args, **kwargs)
        logger.info(f"Found {len(response.data)} dependencies")
        return response

    def create(self, request, *args, **kwargs):
        task_id = request.data.get("task")
        depends_on_id = request.data.get("depends_on")
        logger.info(f"Creating dependency: task={task_id} depends_on={depends_on_id}")
        try:
            response = super().create(request, *args, **kwargs)
            logger.info(f"Dependency created successfully: id={response.data.get('id')}")
            return response
        except Exception as e:
            logger.error(f"Failed to create dependency: {str(e)}")
            raise

    def retrieve(self, request, *args, **kwargs):
        dep_id = kwargs.get("pk")
        logger.info(f"Fetching dependency with id={dep_id}")
        try:
            response = super().retrieve(request, *args, **kwargs)
            logger.info(f"Dependency found: task={response.data.get('task')} depends_on={response.data.get('depends_on')}")
            return response
        except Exception as e:
            logger.warning(f"Dependency with id={dep_id} not found")
            raise

    def destroy(self, request, *args, **kwargs):
        dep_id = kwargs.get("pk")
        logger.info(f"Deleting dependency with id={dep_id}")
        try:
            response = super().destroy(request, *args, **kwargs)
            logger.info(f"Dependency id={dep_id} deleted successfully")
            return response
        except Exception as e:
            logger.error(f"Failed to delete dependency id={dep_id}: {str(e)}")
            raise
