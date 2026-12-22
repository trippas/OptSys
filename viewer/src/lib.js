// three.js and helpers, bundled into the page by build.mjs
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshBVH, acceleratedRaycast } from 'three-mesh-bvh';

window.THREE = THREE;
window.LIB = { OrbitControls, RoomEnvironment, mergeGeometries, MeshBVH, acceleratedRaycast };
