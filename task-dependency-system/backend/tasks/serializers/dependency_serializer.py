import logging
from rest_framework import serializers
from collections import defaultdict
from tasks.models import Dependency
from tasks.utils.cycle_detector import detect_cycle_dfs

logger = logging.getLogger("tasks.serializers.dependency")


class DependencySerializer(serializers.ModelSerializer):
    class Meta:
        model = Dependency
        fields = "__all__"

    def validate(self, data):
        task = data.get("task")
        depends_on = data.get("depends_on")

        logger.debug(f"Validating dependency: task={task}, depends_on={depends_on}")

        if not task or not depends_on:
            logger.warning("Missing task or depends_on in dependency data")
            raise serializers.ValidationError("Both task and depends_on are required.")

        if task == depends_on:
            logger.warning(f"Self-dependency attempted: task={task.id}")
            raise serializers.ValidationError("A task cannot depend on itself.")

        existing = Dependency.objects.filter(task=task, depends_on=depends_on).exists()
        if existing:
            logger.warning(f"Duplicate dependency attempted: task={task.id} -> depends_on={depends_on.id}")
            raise serializers.ValidationError("This dependency already exists.")

        logger.debug("Building dependency graph for cycle detection")
        graph = defaultdict(list)

        for dependency in Dependency.objects.all():
            graph[dependency.depends_on.name].append(dependency.task.name)

        graph[depends_on.name].append(task.name)

        logger.debug(f"Running DFS cycle detection on graph with {len(graph)} nodes")
        cycle = detect_cycle_dfs(graph)

        if cycle:
            cycle_path = " -> ".join(cycle)
            logger.warning(f"Cycle detected: {cycle_path}")
            raise serializers.ValidationError({
                "error": "This dependency would create a cycle.",
                "cycle": cycle_path
            })

        logger.debug("Dependency validation passed - no cycle detected")
        return data

    def create(self, validated_data):
        logger.debug(f"Creating dependency with validated data: {validated_data}")
        dependency = super().create(validated_data)
        logger.info(f"Dependency created: id={dependency.id}, {dependency.task.name} -> {dependency.depends_on.name}")
        return dependency
