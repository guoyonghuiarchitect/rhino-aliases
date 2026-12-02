(function(root){
const rows=[
['视图导向','View navigation',[
['显示模式工具','Display modes','MaxViewport SetDisplayMode SetObjectDisplayMode Zoom DollyZoom'],
['常用视图导向工具','View navigation tools','4View 3View SetView Isometric ViewportProperties'],
['参考图放置工具','Reference images','Picture BackgroundBitmap'],
['状态栏辅助工具','Status bar aids','AutoAlignCPlane Gumball GumballReset GumballAlignment GumballRelocate History HistoryPurge Ortho Planar Osnap SmartTrack']]],
['标准栏工具','Standard tools',[
['保存 | 复原 | 重做 | 更改','Save / Undo / Redo','Save SaveAs Export Undo Redo UndoView RedoView'],
['物件选取工具','Object selection','SelDup SelPt SelCrv SelSrf SelPolySrf SelAll SelMesh SelSubD SelBlockInstance SelDim SelLight SelText SelLayer SelClippingPlane Select Lasso'],
['物件隐藏 | 显示 | 锁定 | 解锁','Hide / Show / Lock / Unlock','Hide Show ShowSelected Invert HidePt ShowPt InvertPt Lock Unlock LockViewport'],
['尺寸标注工具','Dimensions','Dim DimAligned DimAngle DimRadius Leader DimCurveLength DimVolume'],
['功能键设置工具','Function keys','Help CommandHistory Properties Layer ChangeLayer ChangeToCurrentLayer Grid PointsOn PointsOff EditPtOn ExtractPt SolidPtOn']]],
['基础工具','Basic tools',[
['点 | 分段 | 弹簧线 | 螺旋线','Points / Divide / Helix / Spiral','Point Points CrvStart Divide DivideLength Helix Spiral'],
['曲线绘制工具','Draw curves','Polyline Line Curve InterpCrv InterpCrvOnSrf'],
['几何形态绘制工具','Geometric primitives','Circle Ellipse Sphere Ellipsoid Rectangle Box Polygon'],
['曲线拓展工具','Extended curve tools','Pipe Between ContinueCurve CurveThroughPt TweenCurves LineNormal'],
['移动 | 复制 | 旋转 | 镜像','Move / Copy / Rotate / Mirror','Move Copy Rotate Rotate3D Mirror'],
['缩放工具','Scale','Scale Scale1D Scale2D ScalePositions'],
['阵列 | 定位工具','Array / Orient','ArrayLinear ArrayCrv ArrayPolar Array Orient Orient3Pt'],
['显示 | 分析工具','Display / Analyze','Zebra DraftAngleAnalysis ShowEdges ShowEnds CurvatureGraph CrvDeviation What Mesh'],
['组合 | 炸开 | 抽离','Join / Explode / Extract','Join Explode Group Ungroup ExplodeBlock JoinEdge ExtractSrf'],
['修剪 | 分割工具','Trim / Split','Trim Split Untrim SplitEdge MergeEdge']]],
['成形工具','Form tools',[
['基本体成形工具','Primitive forms','Plane SrfPt ExtrudeCrv ExtrudeSrf Revolve RailRevolve AreaCentroid VolumeCentroid'],
['曲面成形工具','Surface forms','Loft Sweep1 Sweep2 Patch PlanarSrf Cap'],
['混接 | 衔接 | 合并','Blend / Match / Merge','Blend BlendCrv BlendSrf MatchSrf Match MergeSrf'],
['倒角工具','Fillets and chamfers','FilletEdge BlendEdge ChamferEdge Fillet FilletSrf FilletCorners Chamfer'],
['偏移工具','Offset','Offset OffsetSrf OffsetCrvOnSrf Fin VariableOffsetSrf'],
['布尔运算 | 变形工具','Booleans / Deformation','BooleanSplit BooleanUnion BooleanDifference BooleanIntersection CageEdit BoundingBox'],
['延伸 | 圆洞 | 放置洞','Extend / Holes','ExtendSrf Extend ExtendDynamic ExtendTrimmedSrf RoundHole PlaceHole']]],
['曲线曲面编辑工具','Curve and surface editing',[
['物件相交工具','Object intersections','Project Pull DupEdge ExtractIsoCurve ExtractWireframe Intersect'],
['重建 | 逼近 | 调点工具','Rebuild / Fit / Adjust','Rebuild FitCrv FitSrf RebuildEdges ChangeDegree MoveUVN'],
['属性优化工具','Refine properties','InsertKnot RemoveKnot MakeUniform MakePeriodic ShrinkTrimmedSrfToEdge SrfSeam CrvSeam RemoveMultiKnot RemoveAllNakedMicroEdges'],
['对齐工具','Align','SetPt Distribute Align'],
['工作平面 | 单一视图模式工具','CPlane / OneView','CPlane OneView'],
['反转 | 分析 | 流动工具','Flip / Analyze / Flow','Flip Dir CreateUVCrv ApplyCrv FlowAlongSrf Flow Splop'],
['压平 | 断面线 | 形变工具','Flatten / Contour / Deform','Smash Contour Bend Shear Twist'],
['辅助工具','Utilities','Rescue3dmFile TextObject Text ViewCaptureToFile Dot ClippingPlane TurnTable Fullscreen CommandPrompt']]],
['细分曲面工具','SubD tools',[
['细分转换工具','SubD conversion','SubDDisplayToggle ToNurbs MeshFromLines ToSubD'],
['细分选取工具','SubD selection','SelectionFilterVertices SelectionFilterEdges SelectionFilterFaces SelectionFilterNone SubDFaceEdgeVertexToggle'],
['细分几何体工具','SubD primitives','SubDPlane SubDBox SubDCylinder SubDSphere SubDTorus MultiPipe'],
['细分成形工具','SubD creation','MakeSubDFriendly SubDFace AppendFace Subdivide SubDRevolve SubDSweep1 SubDSweep2 SubDLoft FillMeshHole QuadRemesh'],
['细分对称工具','SubD symmetry','Reflect RemoveSymmetry SubDRadialSymmetry RemoveSubDRadialSymmetry FindSubDSymmetry'],
['细分指令合集工具','SubD command collection','SplitMultiple ShowControlNet HideControlNet MeshFromPolylines RebuildSharedEdges'],
['细分编辑工具','SubD editing','InsertPoint InsertEdge Crease SubDCrease RemoveCrease Bevel Bridge Slide OffsetSubD']]]
];
let number=0;const groups=rows.map(([name,en,children],i)=>({id:'ys-group-'+(i+1),name,en,children:children.map(([name,en,commands])=>({id:'ys-'+String(++number).padStart(2,'0'),name,en,commands:commands.toLowerCase().split(' ')}))}));
const leaves=groups.flatMap(g=>g.children),map={};for(const leaf of leaves)for(const cmd of leaf.commands)if(!map[cmd])map[cmd]=leaf.id;
function classify(entry){if(leaves.some(l=>l.id===entry.yunshangCategory)||entry.yunshangCategory==='ys-unmatched')return entry.yunshangCategory;const tokens=String(entry.macro||'').match(/[A-Za-z][A-Za-z0-9]*|[0-9]+[A-Za-z][A-Za-z0-9]*/g)||[];const first=tokens.find(t=>!['noecho','echo'].includes(t.toLowerCase()));return map[(first||'').toLowerCase()]||'ys-unmatched';}
const api={groups,leaves,classify};if(typeof module!=='undefined')module.exports=api;else root.Yunshang=api;
})(globalThis);
