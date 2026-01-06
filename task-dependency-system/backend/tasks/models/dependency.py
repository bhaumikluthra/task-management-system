from django.db import models
from .task import Task


class Dependency(models.Model):
    task = models.ForeignKey(
        Task,
        on_delete=models.CASCADE,
        related_name="dependencies"
    )
    depends_on = models.ForeignKey(
        Task,
        on_delete=models.CASCADE,
        related_name="dependents"
    )

    class Meta:
        unique_together = ("task", "depends_on")

    def __str__(self):
        return f"{self.task.name} depends on {self.depends_on.name}"

