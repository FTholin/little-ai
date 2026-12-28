import {
  BackSide,
  type BufferGeometry,
  CatmullRomCurve3,
  Color,
  type ColorRepresentation,
  Mesh,
  type Object3D,
  ShaderMaterial,
  TubeGeometry,
  Vector3,
} from 'three';

export type Point = readonly [x: number, y: number, z: number];

const OUTLINE = 0.026;

// Three flat tones per color. The light follows the camera, so no real light is needed.
const flatMaterial = (color: ColorRepresentation) =>
  new ShaderMaterial({
    uniforms: { color: { value: new Color(color) } },
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 color;
      varying vec3 vNormal;
      void main() {
        float light = dot(normalize(vNormal), normalize(vec3(-0.5, 0.42, 0.75)));
        float tone = 0.62 + 0.42 * smoothstep(0.33, 0.35, light) + 0.12 * smoothstep(0.93, 0.94, light);
        gl_FragColor = vec4(color * tone, 1.0);
        #include <colorspace_fragment>
      }`,
  });

/** The outline is the back of the same object, slightly inflated. */
const outline = new ShaderMaterial({
  side: BackSide,
  uniforms: { color: { value: new Color('#17131c') } },
  vertexShader: `
    void main() {
      vec4 place = modelViewMatrix * vec4(position, 1.0);
      place.xyz += normalize(normalMatrix * normal) * ${OUTLINE};
      gl_Position = projectionMatrix * place;
    }`,
  fragmentShader: `
    uniform vec3 color;
    void main() {
      gl_FragColor = vec4(color, 1.0);
      #include <colorspace_fragment>
    }`,
});

export type Drawing = Mesh<BufferGeometry, ShaderMaterial>;

interface Options {
  at?: Point;
  scale?: Point;
  /** Small details such as the eyes have no outline of their own. */
  outlined?: boolean;
}

/** Adds an object drawn in cartoon style. */
export function draw(
  parent: Object3D,
  geometry: BufferGeometry,
  color: ColorRepresentation,
  { at = [0, 0, 0], scale = [1, 1, 1], outlined = true }: Options = {},
): Drawing {
  const mesh = new Mesh(geometry, flatMaterial(color));
  mesh.position.set(...at);
  mesh.scale.set(...scale);
  if (outlined) mesh.add(new Mesh(geometry, outline));
  parent.add(mesh);
  return mesh;
}

export const recolor = (drawing: Drawing, color: ColorRepresentation) =>
  drawing.material.uniforms.color?.value.set(color);

export const vector = (point: Point) => new Vector3(...point);

export const tube = (points: readonly Point[], radius: number) =>
  new TubeGeometry(new CatmullRomCurve3(points.map(vector)), 24, radius, 10);
