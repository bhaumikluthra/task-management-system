import logging

logger = logging.getLogger("tasks.utils.cycle_detector")


def detect_cycle_dfs(graph):
    logger.debug(f"Starting DFS cycle detection with {len(graph)} nodes")

    visited = set()
    current_path = set()
    parent = {}

    for start_node in graph:
        if start_node in visited:
            continue

        logger.debug(f"Starting DFS from node: {start_node}")
        stack = [(start_node, 0)]

        while stack:
            node, neighbor_index = stack[-1]

            if node not in visited:
                visited.add(node)
                current_path.add(node)
                logger.debug(f"Visiting node: {node}")

            neighbors = graph.get(node, [])

            if neighbor_index == len(neighbors):
                current_path.remove(node)
                stack.pop()
                logger.debug(f"Backtracking from node: {node}")
                continue

            neighbor = neighbors[neighbor_index]
            stack[-1] = (node, neighbor_index + 1)

            if neighbor not in visited:
                parent[neighbor] = node
                stack.append((neighbor, 0))
                logger.debug(f"Moving to neighbor: {neighbor}")

            elif neighbor in current_path:
                logger.info(f"Cycle detected at node: {neighbor}")
                cycle = [neighbor]
                current = node
                while current != neighbor:
                    cycle.append(current)
                    current = parent[current]
                cycle.append(neighbor)
                cycle_result = cycle[::-1]
                logger.info(f"Cycle path: {' -> '.join(cycle_result)}")
                return cycle_result

    logger.debug("No cycle detected")
    return []
