# Edge Line Debugging Guide

## Overview

Comprehensive debugging has been added to the edge rendering system to help identify issues with edge lines between elements in the workspace graph.

## What Was Added

### 1. Custom Edge Component Debugging (`components/custom-edges.tsx`)

Each custom edge component now logs detailed information when rendered:

#### DepartmentTeamEdge (🔵)
- Source position (x, y, position)
- Target position (x, y, position)
- Edge path SVG data (first 100 characters)
- Style properties (stroke color, width)
- Marker end (arrow heads)
- Label position and data

#### OrganizationDepartmentEdge (🟢)
- Same as above with budget label tracking

#### CollaborationEdge (🟣)
- Same as above for bezier curve edges with collaboration type

### 2. Graph Creation Debugging (`components/workspace-graph.tsx`)

The main graph component now logs:

**Initial Creation Phase:**
- Selected workspace ID
- Each organization node creation
- Each department node creation
- Each team node creation
- Each edge creation with:
  - Edge ID
  - Animation state
  - Stroke color
  - Stroke width
- Summary statistics (total nodes, total edges, edge types)

**State Update Phase:**
- Node selection changes
- Edge animation changes with full logic breakdown:
  - Is organization selected?
  - Is edge from organization?
  - Is target selected?
  - Should animate?
  - New stroke color and width

**Current State Tracking:**
- Whenever nodes or edges state changes, logs:
  - Total node count
  - Total edge count
  - Detailed edge state (id, type, source, target, animated, stroke, strokeWidth)

## How to Use This Debugging

### 1. Open Browser Developer Console

Open your browser's developer console (F12 or Cmd+Option+I on Mac).

### 2. Run Your Application

```bash
npm run dev
```

### 3. Monitor Console Output

You'll see structured console output with emojis for easy identification:

```
🏗️  Building initial nodes and edges...
📌 Selected Workspace: null
✅ Created organization node: global
➕ Creating org→dept edge: global-oncology
  animated: false
  stroke: "hsl(240 5% 64%)"
  strokeWidth: 2
...
📊 Summary:
  totalNodes: 10
  totalEdges: 9
  orgToDepEdges: 3
  deptToTeamEdges: 6
```

### 4. Interact with the Graph

Click on nodes and watch the console for:

```
🔄 Updating nodes and edges based on selection: solid-tumors
  Node global: selected=false
  Node oncology: selected=false
  Node solid-tumors: selected=true
  Edge oncology-solid-tumors:
    isOrgSelected: false
    isEdgeFromOrg: false
    isTargetSelected: true
    shouldAnimate: true
    newStroke: "hsl(217 91% 60%)"
    newStrokeWidth: 3
```

### 5. Watch Edge Rendering

When edges are actually rendered, you'll see:

```
🔵 DepartmentTeamEdge: oncology-solid-tumors
📍 Source Position: {sourceX: 140, sourceY: 250, sourcePosition: "bottom"}
🎯 Target Position: {targetX: 180, targetY: 550, targetPosition: "top"}
🎨 Style: {stroke: "hsl(217 91% 60%)", strokeWidth: 3}
🏷️  Label Position: {labelX: 160, labelY: 400}
📏 Edge Path (first 100 chars): "M140,250 L140,275 Q140,300 165,300 L180,525 Q180,550 180,550"
🎯 Marker End: "react-flow__arrowclosed"
📦 Data: {label: "5 members"}
```

## What to Look For

### Issue #1: Edges Not Appearing

**Check:**
- Are edges being created? Look for "➕ Creating" messages
- Are source/target positions valid numbers?
- Is the edge path string valid SVG?
- Is stroke color a valid CSS color?
- Is strokeWidth a positive number?

### Issue #2: Edges Not Updating on Selection

**Check:**
- Is `selectedWorkspace` changing? Look for "🔄 Updating nodes and edges"
- Is the animation logic correct? Check `shouldAnimate` value
- Are stroke color and strokeWidth updating?
- Is the edge being re-rendered? Look for edge component logs

### Issue #3: Edges Positioned Incorrectly

**Check:**
- Source and target X/Y coordinates
- Node positions vs edge anchor points
- Source and target position handles (top, bottom, left, right)
- Edge path calculation - does it match expected positions?

### Issue #4: Edge Styling Not Applied

**Check:**
- Style object being passed to BaseEdge
- CSS color format (hsl vs hex vs rgb)
- StrokeWidth value
- Whether styles are being overridden by CSS

### Issue #5: Labels Not Appearing

**Check:**
- Label X/Y position calculations
- Is `data.label` or `data.budget` defined?
- Transform CSS string formatting
- Z-index and pointer-events settings

## Common Problems and Solutions

### Problem: Edges flicker or re-render constantly

**Diagnosis:** Check if edge state is changing unnecessarily
**Look for:** Rapid console logging of the same edge ID
**Solution:** May need to memoize edge data or fix state dependencies

### Problem: Some edges render, others don't

**Diagnosis:** Compare console logs between working and non-working edges
**Look for:** Differences in positions, paths, or styles
**Solution:** Likely issue with node positioning or edge type configuration

### Problem: Edges render but are invisible

**Diagnosis:** Check stroke color and width in console
**Look for:** Invalid CSS colors, strokeWidth: 0, or missing style props
**Solution:** Verify style object structure and CSS color format

### Problem: Edge animation not working

**Diagnosis:** Check `animated` property in console
**Look for:** `animated: false` when should be true
**Solution:** Review selection logic in `setEdges` callback

## Disabling Debug Logging

To disable debug logging after identifying the issue, you can:

1. Comment out console.log statements in the files
2. Add a DEBUG flag at the top of each file:

```typescript
const DEBUG = false; // Set to true to enable logging

if (DEBUG) {
  console.log(...);
}
```

## Next Steps

Once you've identified the issue using these logs:

1. Document the specific problem (e.g., "sourceY is NaN for team edges")
2. Trace back to where that value is set
3. Fix the root cause
4. Test with debugging still enabled
5. Remove or disable debug logging once confirmed fixed

## Files Modified

- `components/custom-edges.tsx` - Added logging to all 3 edge components
- `components/workspace-graph.tsx` - Added logging to graph initialization and updates
- `EDGE_DEBUGGING_GUIDE.md` - This file (can be deleted after debugging)
