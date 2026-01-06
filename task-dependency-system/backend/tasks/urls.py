from rest_framework.routers import DefaultRouter
from tasks.views import TaskViewSet, DependencyViewSet

router = DefaultRouter()
router.register("tasks", TaskViewSet, basename="task")
router.register("dependencies", DependencyViewSet, basename="dependency")

urlpatterns = router.urls
