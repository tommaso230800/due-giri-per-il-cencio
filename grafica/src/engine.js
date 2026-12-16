import {
 OrthographicCamera as Rs,BufferGeometry as re,Float32BufferAttribute as Lt,Mesh as rt,ShaderMaterial as ee,UniformsUtils as Fe,Vector2 as st,WebGLRenderTarget as we,Clock as so,Color as ft,Matrix4 as Ot,Vector3 as R,DataTexture as kn,MeshNormalMaterial as eo,DepthTexture as Cs,MeshBasicMaterial as hi,Texture as Ze,MeshDepthMaterial as br,RawShaderMaterial as $a,ColorManagement as se,CanvasTexture as ze,Group as Vt,PlaneGeometry as he,BufferAttribute as $e,MeshStandardMaterial as ct,CatmullRomCurve3 as Ki,TubeGeometry as vn,InstancedMesh as ti,Quaternion as wi,CylinderGeometry as ve,BoxGeometry as ie,IcosahedronGeometry as Ps,ConeGeometry as Hn,SphereGeometry as Le,MeshLambertMaterial as Gn,InstancedBufferAttribute as ui,OctahedronGeometry as Qa,LOD as Va,WebGLRenderer as ka,PerspectiveCamera as Re,Fog as gn,Scene as ji,DirectionalLight as Us,HemisphereLight as Ds,MathUtils as Ar,TorusGeometry as Vn,CircleGeometry as On,Line as Xa,LineBasicMaterial as Mr,Object3D as Te,Points as Er,CapsuleGeometry as Sr,PointLight as Ns,MeshPhysicalMaterial as to,SpotLight as no,Sprite as Ha,SpriteMaterial as yr,Raycaster as ro,EquirectangularReflectionMapping,LinearSRGBColorSpace,Sphere,LinearFilter
} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {clone as copySkin} from 'three/addons/utils/SkeletonUtils.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const Ge=1016,Ie=0,Ye=1000,lo=208,zs=200,pi=100,oo=206,eh=5,pn=1027,fn=1020,Ce=1003,ci=1023,Ti=1009,Ra=2,mi=1006,mh=3201,fe='srgb',nh=1,sh=2,rh=3,wr=4,ah=6,oh=7,xe='srgb',_e=2,Ue=1,th=2,ao=1;
