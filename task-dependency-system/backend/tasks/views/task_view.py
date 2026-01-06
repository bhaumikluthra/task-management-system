import logging
from rest_framework.viewsets import ModelViewSet
from rest_framework.response import Response
from rest_framework import status
from tasks.models import Task
from tasks.serializers import TaskSerializer

logger = logging.getLogger("tasks.views.task")


class TaskViewSet(ModelViewSet):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer

    def list(self, request, *args, **kwargs):
        logger.info("Fetching all tasks")
        response = super().list(request, *args, **kwargs)
        logger.info(f"Found {len(response.data)} tasks")
        return response

    def create(self, request, *args, **kwargs):
        logger.info(f"Creating task with data: {request.data}")
        try:
            response = super().create(request, *args, **kwargs)
            logger.info(f"Task created successfully: id={response.data.get('id')}, name={response.data.get('name')}")
            return response
        except Exception as e:
            logger.error(f"Failed to create task: {str(e)}")
            raise

    def retrieve(self, request, *args, **kwargs):
        task_id = kwargs.get("pk")
        logger.info(f"Fetching task with id={task_id}")
        try:
            response = super().retrieve(request, *args, **kwargs)
            logger.info(f"Task found: {response.data.get('name')}")
            return response
        except Exception as e:
            logger.warning(f"Task with id={task_id} not found")
            raise

    def update(self, request, *args, **kwargs):
        task_id = kwargs.get("pk")
        logger.info(f"Updating task id={task_id} with data: {request.data}")
        try:
            response = super().update(request, *args, **kwargs)
            logger.info(f"Task id={task_id} updated successfully")
            return response
        except Exception as e:
            logger.error(f"Failed to update task id={task_id}: {str(e)}")
            raise

    def destroy(self, request, *args, **kwargs):
        task_id = kwargs.get("pk")
        logger.info(f"Deleting task with id={task_id}")
        try:
            response = super().destroy(request, *args, **kwargs)
            logger.info(f"Task id={task_id} deleted successfully")
            return response
        except Exception as e:
            logger.error(f"Failed to delete task id={task_id}: {str(e)}")
            raise
