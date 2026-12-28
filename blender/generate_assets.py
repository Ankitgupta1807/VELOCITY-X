# Run: blender -b -P generate_assets.py   (UNTESTED — Blender is not available in this environment)
# Generates a track kit (track, lanes, finish line, blocks, trophy) and exports Draco GLB to ../assets/.
import bpy, os
out = os.path.join(os.path.dirname(__file__), "..", "assets"); os.makedirs(out, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(n, c, r=0.8, m=0.0):
    x = bpy.data.materials.new(n); x.use_nodes = True; b = x.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = c; b.inputs["Roughness"].default_value = r; b.inputs["Metallic"].default_value = m; return x
def box(n, loc, sc, m):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.active_object; o.name = n; o.scale = sc; o.data.materials.append(m)
track = mat("track", (0.55, 0.2, 0.12, 1)); white = mat("line", (1, 1, 1, 1)); gold = mat("gold", (0.83, 0.68, 0.2, 1), 0.25, 1)
box("Track", (0, 0, -0.03), (100, 4.88, 0.03), track)
for i in range(9): box(f"Lane{i}", (0, -4.88 + i * 1.22, 0.001), (100, 0.025, 0.002), white)
box("FinishLine", (100, 0, 0.002), (0.2, 4.88, 0.002), white)
for i in range(8): box(f"Block{i}", (-99, -4.27 + i * 1.22, 0.05), (0.2, 0.15, 0.05), gold)
bpy.ops.mesh.primitive_cylinder_add(radius=0.2, depth=0.6, location=(0, -8, 0.3)); bpy.context.active_object.data.materials.append(gold)
bpy.ops.export_scene.gltf(filepath=os.path.join(out, "track_kit.glb"), export_format="GLB", export_draco_mesh_compression_enable=True)
