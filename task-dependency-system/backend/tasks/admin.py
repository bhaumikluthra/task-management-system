from django.contrib import admin
from tasks.models import Task, Dependency

admin.site.register(Task)
admin.site.register(Dependency)
