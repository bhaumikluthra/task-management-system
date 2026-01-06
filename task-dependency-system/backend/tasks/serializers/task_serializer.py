import logging
from rest_framework import serializers
from tasks.models import Task

logger = logging.getLogger("tasks.serializers.task")


class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = "__all__"

    def validate_name(self, value):
        logger.debug(f"Validating task name: {value}")

        if not value or not value.strip():
            logger.warning("Task name is empty or whitespace only")
            raise serializers.ValidationError("Task name cannot be empty.")

        value = value.strip()

        if len(value) < 2:
            logger.warning(f"Task name too short: {value}")
            raise serializers.ValidationError("Task name must be at least 2 characters.")

        logger.debug(f"Task name validated: {value}")
        return value

    def create(self, validated_data):
        logger.debug(f"Creating task with validated data: {validated_data}")
        task = super().create(validated_data)
        logger.info(f"Task created in database: id={task.id}, name={task.name}")
        return task

    def update(self, instance, validated_data):
        logger.debug(f"Updating task id={instance.id} with data: {validated_data}")
        task = super().update(instance, validated_data)
        logger.info(f"Task updated in database: id={task.id}")
        return task
