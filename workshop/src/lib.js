// three.js and helpers, bundled into the page by build.mjs
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshBVH, acceleratedRaycast } from 'three-mesh-bvh';

window.THREE = THREE;
window.LIB = {
  OrbitControls,
  RoomEnvironment,
  LineSegments2,
  LineSegmentsGeometry,
  LineMaterial,
  mergeGeometries,
  MeshBVH,
  acceleratedRaycast,
};
