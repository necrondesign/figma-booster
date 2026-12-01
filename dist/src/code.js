"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };

  // src/mcp-commands.ts
  async function sendProgressUpdate(commandId, commandType, status, progress, totalItems, processedItems, message, payload = null) {
    const update = {
      type: "command_progress",
      commandId,
      commandType,
      status,
      progress,
      totalItems,
      processedItems,
      message,
      timestamp: Date.now()
    };
    if (payload) {
      if (payload.currentChunk !== void 0 && payload.totalChunks !== void 0) {
        update.currentChunk = payload.currentChunk;
        update.totalChunks = payload.totalChunks;
        update.chunkSize = payload.chunkSize;
      }
      update.payload = payload;
    }
    figma.ui.postMessage(update);
    console.log(`Progress update: ${status} - ${progress}% - ${message}`);
    await new Promise((resolve) => setTimeout(resolve, 0));
    return update;
  }
  async function executeMcpCommand(command, params) {
    switch (command) {
      case "get_document_info":
        return await getDocumentInfo();
      case "get_selection":
        return await getSelection();
      case "get_node_info":
        if (!params || !params.nodeId) {
          throw new Error("Missing nodeId parameter");
        }
        return await getNodeInfo(params.nodeId);
      case "get_nodes_info":
        if (!params || !params.nodeIds || !Array.isArray(params.nodeIds)) {
          throw new Error("Missing or invalid nodeIds parameter");
        }
        return await getNodesInfo(params.nodeIds);
      case "read_my_design":
        return await readMyDesign();
      case "create_rectangle":
        return await createRectangle(params);
      case "create_frame":
        return await createFrame(params);
      case "create_text":
        return await createText(params);
      case "set_fill_color":
        return await setFillColor(params);
      case "set_stroke_color":
        return await setStrokeColor(params);
      case "move_node":
        return await moveNode(params);
      case "resize_node":
        return await resizeNode(params);
      case "delete_node":
        return await deleteNode(params);
      case "delete_multiple_nodes":
        return await deleteMultipleNodes(params);
      case "get_styles":
        return await getStyles();
      case "get_local_components":
        return await getLocalComponents(params);
      // case "get_team_components":
      //   return await getTeamComponents();
      case "create_component_instance":
        return await createComponentInstance(params);
      case "export_node_as_image":
        return await exportNodeAsImage(params);
      case "set_corner_radius":
        return await setCornerRadius(params);
      case "set_text_content":
        return await setTextContent(params);
      case "clone_node":
        return await cloneNode(params);
      case "scan_text_nodes":
        return await scanTextNodes(params);
      case "set_multiple_text_contents":
        return await setMultipleTextContents(params);
      case "get_annotations":
        return await getAnnotations(params);
      case "set_annotation":
        return await setAnnotation(params);
      case "scan_nodes_by_types":
        return await scanNodesByTypes(params);
      case "set_multiple_annotations":
        return await setMultipleAnnotations(params);
      case "get_instance_overrides":
        if (params && params.instanceNodeId) {
          const instanceNode = await figma.getNodeByIdAsync(params.instanceNodeId);
          if (!instanceNode) {
            throw new Error(`Instance node not found with ID: ${params.instanceNodeId}`);
          }
          return await getInstanceOverrides(instanceNode);
        }
        return await getInstanceOverrides();
      case "set_instance_overrides":
        if (params && params.targetNodeIds) {
          if (!Array.isArray(params.targetNodeIds)) {
            throw new Error("targetNodeIds must be an array");
          }
          const targetNodes = await getValidTargetInstances(params.targetNodeIds);
          if (!targetNodes.success) {
            figma.notify(targetNodes.message);
            return { success: false, message: targetNodes.message };
          }
          if (params.sourceInstanceId) {
            let sourceInstanceData = null;
            sourceInstanceData = await getSourceInstanceData(params.sourceInstanceId);
            if (!sourceInstanceData.success) {
              figma.notify(sourceInstanceData.message);
              return { success: false, message: sourceInstanceData.message };
            }
            return await setInstanceOverrides(targetNodes.targetInstances, sourceInstanceData);
          } else {
            throw new Error("Missing sourceInstanceId parameter");
          }
        }
        throw new Error("Missing targetNodeIds parameter");
      case "set_layout_mode":
        return await setLayoutMode(params);
      case "set_padding":
        return await setPadding(params);
      case "set_axis_align":
        return await setAxisAlign(params);
      case "set_layout_sizing":
        return await setLayoutSizing(params);
      case "set_item_spacing":
        return await setItemSpacing(params);
      case "get_reactions":
        if (!params || !params.nodeIds || !Array.isArray(params.nodeIds)) {
          throw new Error("Missing or invalid nodeIds parameter");
        }
        return await getReactions(params.nodeIds);
      case "set_default_connector":
        return await setDefaultConnector(params);
      case "create_connections":
        return await createConnections(params);
      case "set_focus":
        return await setFocus(params);
      case "set_selections":
        return await setSelections(params);
      case "set_image_fill":
        return await setImageFill(params);
      case "rename_node":
        return await renameNode(params);
      case "create_section":
        return await createSection(params);
      case "set_parent":
        return await setParent(params);
      default:
        throw new Error(`Unknown command: ${command}`);
    }
  }
  async function getDocumentInfo() {
    await figma.currentPage.loadAsync();
    const page = figma.currentPage;
    return {
      name: page.name,
      id: page.id,
      type: page.type,
      children: page.children.map((node) => ({
        id: node.id,
        name: node.name,
        type: node.type
      })),
      currentPage: {
        id: page.id,
        name: page.name,
        childCount: page.children.length
      },
      pages: [
        {
          id: page.id,
          name: page.name,
          childCount: page.children.length
        }
      ]
    };
  }
  async function getSelection() {
    return {
      selectionCount: figma.currentPage.selection.length,
      selection: figma.currentPage.selection.map((node) => ({
        id: node.id,
        name: node.name,
        type: node.type,
        visible: node.visible
      }))
    };
  }
  function rgbaToHex(color) {
    var r = Math.round(color.r * 255);
    var g = Math.round(color.g * 255);
    var b = Math.round(color.b * 255);
    var a = color.a !== void 0 ? Math.round(color.a * 255) : 255;
    if (a === 255) {
      return "#" + [r, g, b].map((x) => {
        return x.toString(16).padStart(2, "0");
      }).join("");
    }
    return "#" + [r, g, b, a].map((x) => {
      return x.toString(16).padStart(2, "0");
    }).join("");
  }
  function filterFigmaNode(node) {
    if (node.type === "VECTOR") {
      return null;
    }
    var filtered = {
      id: node.id,
      name: node.name,
      type: node.type
    };
    if (node.fills && node.fills.length > 0) {
      filtered.fills = node.fills.map((fill) => {
        var processedFill = Object.assign({}, fill);
        delete processedFill.boundVariables;
        delete processedFill.imageRef;
        if (processedFill.gradientStops) {
          processedFill.gradientStops = processedFill.gradientStops.map(
            (stop) => {
              var processedStop = Object.assign({}, stop);
              if (processedStop.color) {
                processedStop.color = rgbaToHex(processedStop.color);
              }
              delete processedStop.boundVariables;
              return processedStop;
            }
          );
        }
        if (processedFill.color) {
          processedFill.color = rgbaToHex(processedFill.color);
        }
        return processedFill;
      });
    }
    if (node.strokes && node.strokes.length > 0) {
      filtered.strokes = node.strokes.map((stroke) => {
        var processedStroke = Object.assign({}, stroke);
        delete processedStroke.boundVariables;
        if (processedStroke.color) {
          processedStroke.color = rgbaToHex(processedStroke.color);
        }
        return processedStroke;
      });
    }
    if (node.cornerRadius !== void 0) {
      filtered.cornerRadius = node.cornerRadius;
    }
    if (node.absoluteBoundingBox) {
      filtered.absoluteBoundingBox = node.absoluteBoundingBox;
    }
    if (node.characters) {
      filtered.characters = node.characters;
    }
    if (node.style) {
      filtered.style = {
        fontFamily: node.style.fontFamily,
        fontStyle: node.style.fontStyle,
        fontWeight: node.style.fontWeight,
        fontSize: node.style.fontSize,
        textAlignHorizontal: node.style.textAlignHorizontal,
        letterSpacing: node.style.letterSpacing,
        lineHeightPx: node.style.lineHeightPx
      };
    }
    if (node.children) {
      filtered.children = node.children.map((child) => {
        return filterFigmaNode(child);
      }).filter((child) => {
        return child !== null;
      });
    }
    return filtered;
  }
  async function getNodeInfo(nodeId) {
    const node = await figma.getNodeByIdAsync(nodeId);
    if (!node) {
      throw new Error(`Node not found with ID: ${nodeId}`);
    }
    const response = await node.exportAsync({
      format: "JSON_REST_V1"
    });
    return filterFigmaNode(response.document);
  }
  async function getNodesInfo(nodeIds) {
    try {
      const nodes = await Promise.all(
        nodeIds.map((id) => figma.getNodeByIdAsync(id))
      );
      const validNodes = nodes.filter((node) => node !== null);
      const responses = await Promise.all(
        validNodes.map(async (node) => {
          const response = await node.exportAsync({
            format: "JSON_REST_V1"
          });
          return {
            nodeId: node.id,
            document: filterFigmaNode(response.document)
          };
        })
      );
      return responses;
    } catch (error) {
      throw new Error(`Error getting nodes info: ${error.message}`);
    }
  }
  async function getReactions(nodeIds) {
    try {
      let getNodePath2 = function(node) {
        const path = [];
        let current = node;
        while (current && current.parent) {
          path.unshift(current.name);
          current = current.parent;
        }
        return path.join(" > ");
      };
      var getNodePath = getNodePath2;
      const commandId = generateCommandId();
      sendProgressUpdate(
        commandId,
        "get_reactions",
        "started",
        0,
        nodeIds.length,
        0,
        `Starting deep search for reactions in ${nodeIds.length} nodes and their children`
      );
      async function findNodesWithReactions(node, processedNodes = /* @__PURE__ */ new Set(), depth = 0, results = []) {
        if (processedNodes.has(node.id)) {
          return results;
        }
        processedNodes.add(node.id);
        let filteredReactions = [];
        if (node.reactions && node.reactions.length > 0) {
          filteredReactions = node.reactions.filter((r) => {
            if (r.action && r.action.navigation === "CHANGE_TO") return false;
            if (Array.isArray(r.actions)) {
              return !r.actions.some((a) => a.navigation === "CHANGE_TO");
            }
            return true;
          });
        }
        const hasFilteredReactions = filteredReactions.length > 0;
        if (hasFilteredReactions) {
          results.push({
            id: node.id,
            name: node.name,
            type: node.type,
            depth,
            hasReactions: true,
            reactions: filteredReactions,
            path: getNodePath2(node)
          });
          await highlightNodeWithAnimation(node);
        }
        if (node.children) {
          for (const child of node.children) {
            await findNodesWithReactions(child, processedNodes, depth + 1, results);
          }
        }
        return results;
      }
      async function highlightNodeWithAnimation(node) {
        const originalStrokeWeight = node.strokeWeight;
        const originalStrokes = node.strokes ? [...node.strokes] : [];
        try {
          node.strokeWeight = 4;
          node.strokes = [{
            type: "SOLID",
            color: { r: 1, g: 0.5, b: 0 },
            // Orange color
            opacity: 0.8
          }];
          setTimeout(() => {
            try {
              node.strokeWeight = originalStrokeWeight;
              node.strokes = originalStrokes;
            } catch (restoreError) {
              console.error(`Error restoring node stroke: ${restoreError.message}`);
            }
          }, 1500);
        } catch (highlightError) {
          console.error(`Error highlighting node: ${highlightError.message}`);
        }
      }
      let allResults = [];
      let processedCount = 0;
      const totalCount = nodeIds.length;
      for (let i = 0; i < nodeIds.length; i++) {
        try {
          const nodeId = nodeIds[i];
          const node = await figma.getNodeByIdAsync(nodeId);
          if (!node) {
            processedCount++;
            sendProgressUpdate(
              commandId,
              "get_reactions",
              "in_progress",
              processedCount / totalCount,
              totalCount,
              processedCount,
              `Node not found: ${nodeId}`
            );
            continue;
          }
          const processedNodes = /* @__PURE__ */ new Set();
          const nodeResults = await findNodesWithReactions(node, processedNodes);
          allResults = allResults.concat(nodeResults);
          processedCount++;
          sendProgressUpdate(
            commandId,
            "get_reactions",
            "in_progress",
            processedCount / totalCount,
            totalCount,
            processedCount,
            `Processed node ${processedCount}/${totalCount}, found ${nodeResults.length} nodes with reactions`
          );
        } catch (error) {
          processedCount++;
          sendProgressUpdate(
            commandId,
            "get_reactions",
            "in_progress",
            processedCount / totalCount,
            totalCount,
            processedCount,
            `Error processing node: ${error.message}`
          );
        }
      }
      sendProgressUpdate(
        commandId,
        "get_reactions",
        "completed",
        1,
        totalCount,
        totalCount,
        `Completed deep search: found ${allResults.length} nodes with reactions.`
      );
      return {
        nodesCount: nodeIds.length,
        nodesWithReactions: allResults.length,
        nodes: allResults
      };
    } catch (error) {
      throw new Error(`Failed to get reactions: ${error.message}`);
    }
  }
  async function readMyDesign() {
    try {
      const nodes = await Promise.all(
        figma.currentPage.selection.map((node) => figma.getNodeByIdAsync(node.id))
      );
      const validNodes = nodes.filter((node) => node !== null);
      const responses = await Promise.all(
        validNodes.map(async (node) => {
          const response = await node.exportAsync({
            format: "JSON_REST_V1"
          });
          return {
            nodeId: node.id,
            document: filterFigmaNode(response.document)
          };
        })
      );
      return responses;
    } catch (error) {
      throw new Error(`Error getting nodes info: ${error.message}`);
    }
  }
  async function createRectangle(params) {
    const {
      x = 0,
      y = 0,
      width = 100,
      height = 100,
      name = "Rectangle",
      parentId
    } = params || {};
    const rect = figma.createRectangle();
    rect.x = x;
    rect.y = y;
    rect.resize(width, height);
    rect.name = name;
    if (parentId) {
      const parentNode = await figma.getNodeByIdAsync(parentId);
      if (!parentNode) {
        throw new Error(`Parent node not found with ID: ${parentId}`);
      }
      if (!("appendChild" in parentNode)) {
        throw new Error(`Parent node does not support children: ${parentId}`);
      }
      parentNode.appendChild(rect);
    } else {
      figma.currentPage.appendChild(rect);
    }
    return {
      id: rect.id,
      name: rect.name,
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
      parentId: rect.parent ? rect.parent.id : void 0
    };
  }
  async function createFrame(params) {
    const {
      x = 0,
      y = 0,
      width = 100,
      height = 100,
      name = "Frame",
      parentId,
      fillColor,
      strokeColor,
      strokeWeight,
      layoutMode = "NONE",
      layoutWrap = "NO_WRAP",
      paddingTop = 10,
      paddingRight = 10,
      paddingBottom = 10,
      paddingLeft = 10,
      primaryAxisAlignItems = "MIN",
      counterAxisAlignItems = "MIN",
      layoutSizingHorizontal = "FIXED",
      layoutSizingVertical = "FIXED",
      itemSpacing = 0
    } = params || {};
    const frame = figma.createFrame();
    frame.x = x;
    frame.y = y;
    frame.resize(width, height);
    frame.name = name;
    if (layoutMode !== "NONE") {
      frame.layoutMode = layoutMode;
      frame.layoutWrap = layoutWrap;
      frame.paddingTop = paddingTop;
      frame.paddingRight = paddingRight;
      frame.paddingBottom = paddingBottom;
      frame.paddingLeft = paddingLeft;
      frame.primaryAxisAlignItems = primaryAxisAlignItems;
      frame.counterAxisAlignItems = counterAxisAlignItems;
      frame.layoutSizingHorizontal = layoutSizingHorizontal;
      frame.layoutSizingVertical = layoutSizingVertical;
      frame.itemSpacing = itemSpacing;
    }
    if (fillColor) {
      const paintStyle = {
        type: "SOLID",
        color: {
          r: parseFloat(fillColor.r) || 0,
          g: parseFloat(fillColor.g) || 0,
          b: parseFloat(fillColor.b) || 0
        },
        opacity: parseFloat(fillColor.a) || 1
      };
      frame.fills = [paintStyle];
    }
    if (strokeColor) {
      const strokeStyle = {
        type: "SOLID",
        color: {
          r: parseFloat(strokeColor.r) || 0,
          g: parseFloat(strokeColor.g) || 0,
          b: parseFloat(strokeColor.b) || 0
        },
        opacity: parseFloat(strokeColor.a) || 1
      };
      frame.strokes = [strokeStyle];
    }
    if (strokeWeight !== void 0) {
      frame.strokeWeight = strokeWeight;
    }
    if (parentId) {
      const parentNode = await figma.getNodeByIdAsync(parentId);
      if (!parentNode) {
        throw new Error(`Parent node not found with ID: ${parentId}`);
      }
      if (!("appendChild" in parentNode)) {
        throw new Error(`Parent node does not support children: ${parentId}`);
      }
      parentNode.appendChild(frame);
    } else {
      figma.currentPage.appendChild(frame);
    }
    return {
      id: frame.id,
      name: frame.name,
      x: frame.x,
      y: frame.y,
      width: frame.width,
      height: frame.height,
      fills: frame.fills,
      strokes: frame.strokes,
      strokeWeight: frame.strokeWeight,
      layoutMode: frame.layoutMode,
      layoutWrap: frame.layoutWrap,
      parentId: frame.parent ? frame.parent.id : void 0
    };
  }
  async function createText(params) {
    const {
      x = 0,
      y = 0,
      text = "Text",
      fontSize = 14,
      fontWeight = 400,
      fontColor = { r: 0, g: 0, b: 0, a: 1 },
      // Default to black
      name = "",
      parentId
    } = params || {};
    const getFontStyle = (weight) => {
      switch (weight) {
        case 100:
          return "Thin";
        case 200:
          return "Extra Light";
        case 300:
          return "Light";
        case 400:
          return "Regular";
        case 500:
          return "Medium";
        case 600:
          return "Semi Bold";
        case 700:
          return "Bold";
        case 800:
          return "Extra Bold";
        case 900:
          return "Black";
        default:
          return "Regular";
      }
    };
    const textNode = figma.createText();
    textNode.x = x;
    textNode.y = y;
    textNode.name = name || text;
    try {
      await figma.loadFontAsync({
        family: "Inter",
        style: getFontStyle(fontWeight)
      });
      textNode.fontName = { family: "Inter", style: getFontStyle(fontWeight) };
      textNode.fontSize = parseInt(fontSize);
    } catch (error) {
      console.error("Error setting font size", error);
    }
    setCharacters(textNode, text);
    const paintStyle = {
      type: "SOLID",
      color: {
        r: parseFloat(fontColor.r) || 0,
        g: parseFloat(fontColor.g) || 0,
        b: parseFloat(fontColor.b) || 0
      },
      opacity: parseFloat(fontColor.a) || 1
    };
    textNode.fills = [paintStyle];
    if (parentId) {
      const parentNode = await figma.getNodeByIdAsync(parentId);
      if (!parentNode) {
        throw new Error(`Parent node not found with ID: ${parentId}`);
      }
      if (!("appendChild" in parentNode)) {
        throw new Error(`Parent node does not support children: ${parentId}`);
      }
      parentNode.appendChild(textNode);
    } else {
      figma.currentPage.appendChild(textNode);
    }
    return {
      id: textNode.id,
      name: textNode.name,
      x: textNode.x,
      y: textNode.y,
      width: textNode.width,
      height: textNode.height,
      characters: textNode.characters,
      fontSize: textNode.fontSize,
      fontWeight,
      fontColor,
      fontName: textNode.fontName,
      fills: textNode.fills,
      parentId: textNode.parent ? textNode.parent.id : void 0
    };
  }
  async function setFillColor(params) {
    console.log("setFillColor", params);
    const {
      nodeId,
      color: { r, g, b, a }
    } = params || {};
    if (!nodeId) {
      throw new Error("Missing nodeId parameter");
    }
    const node = await figma.getNodeByIdAsync(nodeId);
    if (!node) {
      throw new Error(`Node not found with ID: ${nodeId}`);
    }
    if (!("fills" in node)) {
      throw new Error(`Node does not support fills: ${nodeId}`);
    }
    const rgbColor = {
      r: parseFloat(r) || 0,
      g: parseFloat(g) || 0,
      b: parseFloat(b) || 0,
      a: parseFloat(a) || 1
    };
    const paintStyle = {
      type: "SOLID",
      color: {
        r: parseFloat(rgbColor.r),
        g: parseFloat(rgbColor.g),
        b: parseFloat(rgbColor.b)
      },
      opacity: parseFloat(rgbColor.a)
    };
    console.log("paintStyle", paintStyle);
    node.fills = [paintStyle];
    return {
      id: node.id,
      name: node.name,
      fills: [paintStyle]
    };
  }
  async function setStrokeColor(params) {
    const {
      nodeId,
      color: { r, g, b, a },
      weight = 1
    } = params || {};
    if (!nodeId) {
      throw new Error("Missing nodeId parameter");
    }
    const node = await figma.getNodeByIdAsync(nodeId);
    if (!node) {
      throw new Error(`Node not found with ID: ${nodeId}`);
    }
    if (!("strokes" in node)) {
      throw new Error(`Node does not support strokes: ${nodeId}`);
    }
    const rgbColor = {
      r: r !== void 0 ? r : 0,
      g: g !== void 0 ? g : 0,
      b: b !== void 0 ? b : 0,
      a: a !== void 0 ? a : 1
    };
    const paintStyle = {
      type: "SOLID",
      color: {
        r: rgbColor.r,
        g: rgbColor.g,
        b: rgbColor.b
      },
      opacity: rgbColor.a
    };
    node.strokes = [paintStyle];
    if ("strokeWeight" in node) {
      node.strokeWeight = weight;
    }
    return {
      id: node.id,
      name: node.name,
      strokes: node.strokes,
      strokeWeight: "strokeWeight" in node ? node.strokeWeight : void 0
    };
  }
  async function setImageFill(params) {
    const { nodeId, imageBase64, scaleMode = "FILL" } = params || {};
    if (!nodeId) {
      throw new Error("Missing nodeId parameter");
    }
    if (!imageBase64) {
      throw new Error("Missing imageBase64 parameter");
    }
    const validScaleModes = ["FILL", "FIT", "CROP", "TILE"];
    if (validScaleModes.indexOf(scaleMode) === -1) {
      throw new Error(
        `Invalid scaleMode: ${scaleMode}. Must be one of: ${validScaleModes.join(", ")}`
      );
    }
    const node = await figma.getNodeByIdAsync(nodeId);
    if (!node) {
      throw new Error(`Node not found with ID: ${nodeId}`);
    }
    if (!("fills" in node)) {
      throw new Error(`Node does not support fills: ${nodeId}`);
    }
    const bytes = base64ToUint8Array(imageBase64);
    let image;
    try {
      image = figma.createImage(bytes);
    } catch (error) {
      throw new Error(
        `Figma rejected the image (supported: PNG/JPG/GIF/WEBP up to 4096x4096): ${error.message}`
      );
    }
    node.fills = [
      {
        type: "IMAGE",
        imageHash: image.hash,
        scaleMode
      }
    ];
    let imageWidth;
    let imageHeight;
    try {
      const size = await image.getSizeAsync();
      imageWidth = size.width;
      imageHeight = size.height;
    } catch (sizeError) {
    }
    return {
      id: node.id,
      name: node.name,
      imageHash: image.hash,
      scaleMode,
      imageWidth,
      imageHeight
    };
  }
  function base64ToUint8Array(base64) {
    if (typeof figma.base64Decode === "function") {
      return figma.base64Decode(base64);
    }
    const base64Chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    const clean = base64.replace(/[^A-Za-z0-9+/]/g, "");
    const length = clean.length;
    const bytes = new Uint8Array(Math.floor(length * 3 / 4));
    let byteIndex = 0;
    for (let i = 0; i < length; i += 4) {
      const a = base64Chars.indexOf(clean[i]);
      const b = base64Chars.indexOf(clean[i + 1]);
      const c = base64Chars.indexOf(clean[i + 2]);
      const d = base64Chars.indexOf(clean[i + 3]);
      bytes[byteIndex++] = a << 2 | b >> 4;
      if (c !== -1) bytes[byteIndex++] = (b & 15) << 4 | c >> 2;
      if (d !== -1) bytes[byteIndex++] = (c & 3) << 6 | d;
    }
    return bytes.slice(0, byteIndex);
  }
  async function renameNode(params) {
    const { nodeId, name } = params || {};
    if (!nodeId) {
      throw new Error("Missing nodeId parameter");
    }
    if (name === void 0 || name === null) {
      throw new Error("Missing name parameter");
    }
    const node = await figma.getNodeByIdAsync(nodeId);
    if (!node) {
      throw new Error(`Node not found with ID: ${nodeId}`);
    }
    const previousName = node.name;
    try {
      node.name = String(name);
    } catch (error) {
      throw new Error(`Cannot rename node: ${error.message}`);
    }
    return {
      id: node.id,
      previousName,
      name: node.name
    };
  }
  async function createSection(params) {
    const {
      x = 0,
      y = 0,
      width = 100,
      height = 100,
      name = "Section"
    } = params || {};
    const section = figma.createSection();
    section.name = name;
    section.x = x;
    section.y = y;
    section.resizeWithoutConstraints(width, height);
    return {
      id: section.id,
      name: section.name,
      x: section.x,
      y: section.y,
      width: section.width,
      height: section.height
    };
  }
  async function setParent(params) {
    const { nodeId, parentId, x, y, index } = params || {};
    if (!nodeId) {
      throw new Error("Missing nodeId parameter");
    }
    if (!parentId) {
      throw new Error("Missing parentId parameter");
    }
    const node = await figma.getNodeByIdAsync(nodeId);
    if (!node) {
      throw new Error(`Node not found with ID: ${nodeId}`);
    }
    const parentNode = await figma.getNodeByIdAsync(parentId);
    if (!parentNode) {
      throw new Error(`Parent node not found with ID: ${parentId}`);
    }
    if (!("appendChild" in parentNode)) {
      throw new Error(`Parent node does not support children: ${parentId}`);
    }
    let ancestor = parentNode;
    while (ancestor) {
      if (ancestor.id === node.id) {
        throw new Error("Cannot move a node into its own subtree");
      }
      ancestor = ancestor.parent;
    }
    const hasAbsolute = "absoluteTransform" in node;
    const absoluteX = hasAbsolute ? node.absoluteTransform[0][2] : void 0;
    const absoluteY = hasAbsolute ? node.absoluteTransform[1][2] : void 0;
    if (index !== void 0) {
      parentNode.insertChild(index, node);
    } else {
      parentNode.appendChild(node);
    }
    if (x !== void 0 && y !== void 0) {
      node.x = x;
      node.y = y;
    } else if (hasAbsolute && "x" in node) {
      const parentAbsoluteX = "absoluteTransform" in parentNode ? parentNode.absoluteTransform[0][2] : 0;
      const parentAbsoluteY = "absoluteTransform" in parentNode ? parentNode.absoluteTransform[1][2] : 0;
      node.x = absoluteX - parentAbsoluteX;
      node.y = absoluteY - parentAbsoluteY;
    }
    return {
      id: node.id,
      name: node.name,
      parentId: parentNode.id,
      parentName: parentNode.name,
      x: "x" in node ? node.x : void 0,
      y: "y" in node ? node.y : void 0,
      index: parentNode.children.indexOf(node)
    };
  }
  async function moveNode(params) {
    const { nodeId, x, y } = params || {};
    if (!nodeId) {
      throw new Error("Missing nodeId parameter");
    }
    if (x === void 0 || y === void 0) {
      throw new Error("Missing x or y parameters");
    }
    const node = await figma.getNodeByIdAsync(nodeId);
    if (!node) {
      throw new Error(`Node not found with ID: ${nodeId}`);
    }
    if (!("x" in node) || !("y" in node)) {
      throw new Error(`Node does not support position: ${nodeId}`);
    }
    node.x = x;
    node.y = y;
    return {
      id: node.id,
      name: node.name,
      x: node.x,
      y: node.y
    };
  }
  async function resizeNode(params) {
    const { nodeId, width, height } = params || {};
    if (!nodeId) {
      throw new Error("Missing nodeId parameter");
    }
    if (width === void 0 || height === void 0) {
      throw new Error("Missing width or height parameters");
    }
    const node = await figma.getNodeByIdAsync(nodeId);
    if (!node) {
      throw new Error(`Node not found with ID: ${nodeId}`);
    }
    if (!("resize" in node)) {
      throw new Error(`Node does not support resizing: ${nodeId}`);
    }
    node.resize(width, height);
    return {
      id: node.id,
      name: node.name,
      width: node.width,
      height: node.height
    };
  }
  async function deleteNode(params) {
    const { nodeId } = params || {};
    if (!nodeId) {
      throw new Error("Missing nodeId parameter");
    }
    const node = await figma.getNodeByIdAsync(nodeId);
    if (!node) {
      throw new Error(`Node not found with ID: ${nodeId}`);
    }
    const nodeInfo = {
      id: node.id,
      name: node.name,
      type: node.type
    };
    node.remove();
    return nodeInfo;
  }
  async function getStyles() {
    const styles = {
      colors: await figma.getLocalPaintStylesAsync(),
      texts: await figma.getLocalTextStylesAsync(),
      effects: await figma.getLocalEffectStylesAsync(),
      grids: await figma.getLocalGridStylesAsync()
    };
    return {
      colors: styles.colors.map((style) => ({
        id: style.id,
        name: style.name,
        key: style.key,
        paint: style.paints[0]
      })),
      texts: styles.texts.map((style) => ({
        id: style.id,
        name: style.name,
        key: style.key,
        fontSize: style.fontSize,
        fontName: style.fontName
      })),
      effects: styles.effects.map((style) => ({
        id: style.id,
        name: style.name,
        key: style.key
      })),
      grids: styles.grids.map((style) => ({
        id: style.id,
        name: style.name,
        key: style.key
      }))
    };
  }
  async function getLocalComponents(params) {
    const commandId = params && params.commandId || generateCommandId();
    const pages = figma.root.children;
    const totalPages = pages.length;
    await sendProgressUpdate(
      commandId,
      "get_local_components",
      "started",
      0,
      totalPages,
      0,
      "Starting component scan across " + totalPages + " pages...",
      null
    );
    var allComponents = [];
    for (var i = 0; i < totalPages; i++) {
      var page = pages[i];
      await page.loadAsync();
      var pageComponents = page.findAllWithCriteria({ types: ["COMPONENT"] });
      for (var j = 0; j < pageComponents.length; j++) {
        var component = pageComponents[j];
        allComponents.push({
          id: component.id,
          name: component.name,
          key: "key" in component ? component.key : null
        });
      }
      var progress = Math.round((i + 1) / totalPages * 100);
      await sendProgressUpdate(
        commandId,
        "get_local_components",
        "in_progress",
        progress,
        totalPages,
        i + 1,
        "Scanned " + page.name + ": " + pageComponents.length + " components (total so far: " + allComponents.length + ")",
        null
      );
    }
    await sendProgressUpdate(
      commandId,
      "get_local_components",
      "completed",
      100,
      totalPages,
      totalPages,
      "Found " + allComponents.length + " components across " + totalPages + " pages",
      null
    );
    return {
      count: allComponents.length,
      components: allComponents
    };
  }
  async function createComponentInstance(params) {
    const { componentKey, componentId, x = 0, y = 0, parentId } = params || {};
    if (!componentKey && !componentId) {
      throw new Error("Missing componentKey or componentId parameter. Use componentId for local components (from get_local_components), or componentKey for published library components.");
    }
    try {
      let component;
      if (componentId) {
        const node = await figma.getNodeByIdAsync(componentId);
        if (!node) {
          throw new Error(`Component node not found with id: ${componentId}`);
        }
        if (node.type !== "COMPONENT") {
          throw new Error(`Node ${componentId} is not a COMPONENT (got type: ${node.type}). Use get_local_components to find valid component IDs.`);
        }
        component = node;
      } else {
        component = await figma.importComponentByKeyAsync(componentKey);
      }
      const instance = component.createInstance();
      instance.x = x;
      instance.y = y;
      if (parentId) {
        const parent = await figma.getNodeByIdAsync(parentId);
        if (parent && "appendChild" in parent) {
          parent.appendChild(instance);
        } else {
          figma.currentPage.appendChild(instance);
        }
      } else {
        figma.currentPage.appendChild(instance);
      }
      const mainComponent = await instance.getMainComponentAsync();
      return {
        id: instance.id,
        name: instance.name,
        x: instance.x,
        y: instance.y,
        width: instance.width,
        height: instance.height,
        mainComponentId: mainComponent ? mainComponent.id : void 0
      };
    } catch (error) {
      throw new Error(`Error creating component instance: ${error.message}`);
    }
  }
  async function exportNodeAsImage(params) {
    const { nodeId, scale = 1, format = "PNG", clip = false } = params || {};
    if (!nodeId) {
      throw new Error("Missing nodeId parameter");
    }
    if (!["PNG", "JPG", "SVG", "PDF"].includes(format)) {
      throw new Error("Invalid export format: " + format);
    }
    const node = await figma.getNodeByIdAsync(nodeId);
    if (!node) {
      throw new Error(`Node not found with ID: ${nodeId}`);
    }
    if (!("exportAsync" in node)) {
      throw new Error(`Node does not support exporting: ${nodeId}`);
    }
    try {
      const settings = __spreadValues(__spreadValues({
        format
      }, format === "PNG" || format === "JPG" ? { constraint: { type: "SCALE", value: scale } } : {}), clip ? { contentsOnly: true, useAbsoluteBounds: true } : {});
      const bytes = await node.exportAsync(settings);
      let mimeType;
      switch (format) {
        case "PNG":
          mimeType = "image/png";
          break;
        case "JPG":
          mimeType = "image/jpeg";
          break;
        case "SVG":
          mimeType = "image/svg+xml";
          break;
        case "PDF":
          mimeType = "application/pdf";
          break;
        default:
          mimeType = "application/octet-stream";
      }
      const base64 = customBase64Encode(bytes);
      return {
        nodeId,
        format,
        scale,
        clip,
        mimeType,
        imageData: base64
      };
    } catch (error) {
      throw new Error(`Error exporting node as image: ${error.message}`);
    }
  }
  function customBase64Encode(bytes) {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let base64 = "";
    const byteLength = bytes.byteLength;
    const byteRemainder = byteLength % 3;
    const mainLength = byteLength - byteRemainder;
    let a, b, c, d;
    let chunk;
    for (let i = 0; i < mainLength; i = i + 3) {
      chunk = bytes[i] << 16 | bytes[i + 1] << 8 | bytes[i + 2];
      a = (chunk & 16515072) >> 18;
      b = (chunk & 258048) >> 12;
      c = (chunk & 4032) >> 6;
      d = chunk & 63;
      base64 += chars[a] + chars[b] + chars[c] + chars[d];
    }
    if (byteRemainder === 1) {
      chunk = bytes[mainLength];
      a = (chunk & 252) >> 2;
      b = (chunk & 3) << 4;
      base64 += chars[a] + chars[b] + "==";
    } else if (byteRemainder === 2) {
      chunk = bytes[mainLength] << 8 | bytes[mainLength + 1];
      a = (chunk & 64512) >> 10;
      b = (chunk & 1008) >> 4;
      c = (chunk & 15) << 2;
      base64 += chars[a] + chars[b] + chars[c] + "=";
    }
    return base64;
  }
  async function setCornerRadius(params) {
    const { nodeId, radius, corners } = params || {};
    if (!nodeId) {
      throw new Error("Missing nodeId parameter");
    }
    if (radius === void 0) {
      throw new Error("Missing radius parameter");
    }
    const node = await figma.getNodeByIdAsync(nodeId);
    if (!node) {
      throw new Error(`Node not found with ID: ${nodeId}`);
    }
    if (!("cornerRadius" in node)) {
      throw new Error(`Node does not support corner radius: ${nodeId}`);
    }
    if (corners && Array.isArray(corners) && corners.length === 4) {
      if ("topLeftRadius" in node) {
        if (corners[0]) node.topLeftRadius = radius;
        if (corners[1]) node.topRightRadius = radius;
        if (corners[2]) node.bottomRightRadius = radius;
        if (corners[3]) node.bottomLeftRadius = radius;
      } else {
        node.cornerRadius = radius;
      }
    } else {
      node.cornerRadius = radius;
    }
    return {
      id: node.id,
      name: node.name,
      cornerRadius: "cornerRadius" in node ? node.cornerRadius : void 0,
      topLeftRadius: "topLeftRadius" in node ? node.topLeftRadius : void 0,
      topRightRadius: "topRightRadius" in node ? node.topRightRadius : void 0,
      bottomRightRadius: "bottomRightRadius" in node ? node.bottomRightRadius : void 0,
      bottomLeftRadius: "bottomLeftRadius" in node ? node.bottomLeftRadius : void 0
    };
  }
  async function setTextContent(params) {
    const { nodeId, text } = params || {};
    if (!nodeId) {
      throw new Error("Missing nodeId parameter");
    }
    if (text === void 0) {
      throw new Error("Missing text parameter");
    }
    const node = await figma.getNodeByIdAsync(nodeId);
    if (!node) {
      throw new Error(`Node not found with ID: ${nodeId}`);
    }
    if (node.type !== "TEXT") {
      throw new Error(`Node is not a text node: ${nodeId}`);
    }
    try {
      await figma.loadFontAsync(node.fontName);
      await setCharacters(node, text);
      return {
        id: node.id,
        name: node.name,
        characters: node.characters,
        fontName: node.fontName
      };
    } catch (error) {
      throw new Error(`Error setting text content: ${error.message}`);
    }
  }
  function uniqBy(arr, predicate) {
    const cb = typeof predicate === "function" ? predicate : (o) => o[predicate];
    return [
      ...arr.reduce((map, item) => {
        const key = item === null || item === void 0 ? item : cb(item);
        map.has(key) || map.set(key, item);
        return map;
      }, /* @__PURE__ */ new Map()).values()
    ];
  }
  async function cloneNode(params) {
    const { nodeId, x, y } = params || {};
    if (!nodeId) {
      throw new Error("Missing nodeId parameter");
    }
    const node = await figma.getNodeByIdAsync(nodeId);
    if (!node) {
      throw new Error(`Node not found with ID: ${nodeId}`);
    }
    const clone = node.clone();
    if (x !== void 0 && y !== void 0) {
      if (!("x" in clone) || !("y" in clone)) {
        throw new Error(`Cloned node does not support position: ${nodeId}`);
      }
      clone.x = x;
      clone.y = y;
    }
    if (node.parent) {
      node.parent.appendChild(clone);
    } else {
      figma.currentPage.appendChild(clone);
    }
    return {
      id: clone.id,
      name: clone.name,
      x: "x" in clone ? clone.x : void 0,
      y: "y" in clone ? clone.y : void 0,
      width: "width" in clone ? clone.width : void 0,
      height: "height" in clone ? clone.height : void 0
    };
  }
  async function scanTextNodes(params) {
    console.log(`Starting to scan text nodes from node ID: ${params.nodeId}`);
    const {
      nodeId,
      useChunking = true,
      chunkSize = 10,
      commandId = generateCommandId()
    } = params || {};
    const node = await figma.getNodeByIdAsync(nodeId);
    if (!node) {
      console.error(`Node with ID ${nodeId} not found`);
      sendProgressUpdate(
        commandId,
        "scan_text_nodes",
        "error",
        0,
        0,
        0,
        `Node with ID ${nodeId} not found`,
        { error: `Node not found: ${nodeId}` }
      );
      throw new Error(`Node with ID ${nodeId} not found`);
    }
    if (!useChunking) {
      const textNodes = [];
      try {
        sendProgressUpdate(
          commandId,
          "scan_text_nodes",
          "started",
          0,
          1,
          // Not known yet how many nodes there are
          0,
          `Starting scan of node "${node.name || nodeId}" without chunking`,
          null
        );
        await findTextNodes(node, [], 0, textNodes);
        sendProgressUpdate(
          commandId,
          "scan_text_nodes",
          "completed",
          100,
          textNodes.length,
          textNodes.length,
          `Scan complete. Found ${textNodes.length} text nodes.`,
          { textNodes }
        );
        return {
          success: true,
          message: `Scanned ${textNodes.length} text nodes.`,
          count: textNodes.length,
          textNodes,
          commandId
        };
      } catch (error) {
        console.error("Error scanning text nodes:", error);
        sendProgressUpdate(
          commandId,
          "scan_text_nodes",
          "error",
          0,
          0,
          0,
          `Error scanning text nodes: ${error.message}`,
          { error: error.message }
        );
        throw new Error(`Error scanning text nodes: ${error.message}`);
      }
    }
    console.log(`Using chunked scanning with chunk size: ${chunkSize}`);
    const nodesToProcess = [];
    sendProgressUpdate(
      commandId,
      "scan_text_nodes",
      "started",
      0,
      0,
      // Not known yet how many nodes there are
      0,
      `Starting chunked scan of node "${node.name || nodeId}"`,
      { chunkSize }
    );
    await collectNodesToProcess(node, [], 0, nodesToProcess);
    const totalNodes = nodesToProcess.length;
    console.log(`Found ${totalNodes} total nodes to process`);
    const totalChunks = Math.ceil(totalNodes / chunkSize);
    console.log(`Will process in ${totalChunks} chunks`);
    sendProgressUpdate(
      commandId,
      "scan_text_nodes",
      "in_progress",
      5,
      // 5% progress for collection phase
      totalNodes,
      0,
      `Found ${totalNodes} nodes to scan. Will process in ${totalChunks} chunks.`,
      {
        totalNodes,
        totalChunks,
        chunkSize
      }
    );
    const allTextNodes = [];
    let processedNodes = 0;
    let chunksProcessed = 0;
    for (let i = 0; i < totalNodes; i += chunkSize) {
      const chunkEnd = Math.min(i + chunkSize, totalNodes);
      console.log(
        `Processing chunk ${chunksProcessed + 1}/${totalChunks} (nodes ${i} to ${chunkEnd - 1})`
      );
      sendProgressUpdate(
        commandId,
        "scan_text_nodes",
        "in_progress",
        Math.round(5 + chunksProcessed / totalChunks * 90),
        // 5-95% for processing
        totalNodes,
        processedNodes,
        `Processing chunk ${chunksProcessed + 1}/${totalChunks}`,
        {
          currentChunk: chunksProcessed + 1,
          totalChunks,
          textNodesFound: allTextNodes.length
        }
      );
      const chunkNodes = nodesToProcess.slice(i, chunkEnd);
      const chunkTextNodes = [];
      for (const nodeInfo of chunkNodes) {
        if (nodeInfo.node.type === "TEXT") {
          try {
            const textNodeInfo = await processTextNode(
              nodeInfo.node,
              nodeInfo.parentPath,
              nodeInfo.depth
            );
            if (textNodeInfo) {
              chunkTextNodes.push(textNodeInfo);
            }
          } catch (error) {
            console.error(`Error processing text node: ${error.message}`);
          }
        }
        await delay(5);
      }
      allTextNodes.push(...chunkTextNodes);
      processedNodes += chunkNodes.length;
      chunksProcessed++;
      sendProgressUpdate(
        commandId,
        "scan_text_nodes",
        "in_progress",
        Math.round(5 + chunksProcessed / totalChunks * 90),
        // 5-95% for processing
        totalNodes,
        processedNodes,
        `Processed chunk ${chunksProcessed}/${totalChunks}. Found ${allTextNodes.length} text nodes so far.`,
        {
          currentChunk: chunksProcessed,
          totalChunks,
          processedNodes,
          textNodesFound: allTextNodes.length,
          chunkResult: chunkTextNodes
        }
      );
      if (i + chunkSize < totalNodes) {
        await delay(50);
      }
    }
    sendProgressUpdate(
      commandId,
      "scan_text_nodes",
      "completed",
      100,
      totalNodes,
      processedNodes,
      `Scan complete. Found ${allTextNodes.length} text nodes.`,
      {
        textNodes: allTextNodes,
        processedNodes,
        chunks: chunksProcessed
      }
    );
    return {
      success: true,
      message: `Chunked scan complete. Found ${allTextNodes.length} text nodes.`,
      totalNodes: allTextNodes.length,
      processedNodes,
      chunks: chunksProcessed,
      textNodes: allTextNodes,
      commandId
    };
  }
  async function collectNodesToProcess(node, parentPath = [], depth = 0, nodesToProcess = []) {
    if (node.visible === false) return;
    const nodePath = [...parentPath, node.name || `Unnamed ${node.type}`];
    nodesToProcess.push({
      node,
      parentPath: nodePath,
      depth
    });
    if ("children" in node) {
      for (const child of node.children) {
        await collectNodesToProcess(child, nodePath, depth + 1, nodesToProcess);
      }
    }
  }
  async function processTextNode(node, parentPath, depth) {
    if (node.type !== "TEXT") return null;
    try {
      let fontFamily = "";
      let fontStyle = "";
      if (node.fontName) {
        if (typeof node.fontName === "object") {
          if ("family" in node.fontName) fontFamily = node.fontName.family;
          if ("style" in node.fontName) fontStyle = node.fontName.style;
        }
      }
      const safeTextNode = {
        id: node.id,
        name: node.name || "Text",
        type: node.type,
        characters: node.characters,
        fontSize: typeof node.fontSize === "number" ? node.fontSize : 0,
        fontFamily,
        fontStyle,
        x: typeof node.x === "number" ? node.x : 0,
        y: typeof node.y === "number" ? node.y : 0,
        width: typeof node.width === "number" ? node.width : 0,
        height: typeof node.height === "number" ? node.height : 0,
        path: parentPath.join(" > "),
        depth
      };
      try {
        const originalFills = JSON.parse(JSON.stringify(node.fills));
        node.fills = [
          {
            type: "SOLID",
            color: { r: 1, g: 0.5, b: 0 },
            opacity: 0.3
          }
        ];
        await delay(100);
        try {
          node.fills = originalFills;
        } catch (err) {
          console.error("Error resetting fills:", err);
        }
      } catch (highlightErr) {
        console.error("Error highlighting text node:", highlightErr);
      }
      return safeTextNode;
    } catch (nodeErr) {
      console.error("Error processing text node:", nodeErr);
      return null;
    }
  }
  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  async function findTextNodes(node, parentPath = [], depth = 0, textNodes = []) {
    if (node.visible === false) return;
    const nodePath = [...parentPath, node.name || `Unnamed ${node.type}`];
    if (node.type === "TEXT") {
      try {
        let fontFamily = "";
        let fontStyle = "";
        if (node.fontName) {
          if (typeof node.fontName === "object") {
            if ("family" in node.fontName) fontFamily = node.fontName.family;
            if ("style" in node.fontName) fontStyle = node.fontName.style;
          }
        }
        const safeTextNode = {
          id: node.id,
          name: node.name || "Text",
          type: node.type,
          characters: node.characters,
          fontSize: typeof node.fontSize === "number" ? node.fontSize : 0,
          fontFamily,
          fontStyle,
          x: typeof node.x === "number" ? node.x : 0,
          y: typeof node.y === "number" ? node.y : 0,
          width: typeof node.width === "number" ? node.width : 0,
          height: typeof node.height === "number" ? node.height : 0,
          path: nodePath.join(" > "),
          depth
        };
        try {
          const originalFills = JSON.parse(JSON.stringify(node.fills));
          node.fills = [
            {
              type: "SOLID",
              color: { r: 1, g: 0.5, b: 0 },
              opacity: 0.3
            }
          ];
          await delay(500);
          try {
            node.fills = originalFills;
          } catch (err) {
            console.error("Error resetting fills:", err);
          }
        } catch (highlightErr) {
          console.error("Error highlighting text node:", highlightErr);
        }
        textNodes.push(safeTextNode);
      } catch (nodeErr) {
        console.error("Error processing text node:", nodeErr);
      }
    }
    if ("children" in node) {
      for (const child of node.children) {
        await findTextNodes(child, nodePath, depth + 1, textNodes);
      }
    }
  }
  async function setMultipleTextContents(params) {
    const { nodeId, text } = params || {};
    const commandId = params.commandId || generateCommandId();
    if (!nodeId || !text || !Array.isArray(text)) {
      const errorMsg = "Missing required parameters: nodeId and text array";
      sendProgressUpdate(
        commandId,
        "set_multiple_text_contents",
        "error",
        0,
        0,
        0,
        errorMsg,
        { error: errorMsg }
      );
      throw new Error(errorMsg);
    }
    console.log(
      `Starting text replacement for node: ${nodeId} with ${text.length} text replacements`
    );
    sendProgressUpdate(
      commandId,
      "set_multiple_text_contents",
      "started",
      0,
      text.length,
      0,
      `Starting text replacement for ${text.length} nodes`,
      { totalReplacements: text.length }
    );
    const results = [];
    let successCount = 0;
    let failureCount = 0;
    const CHUNK_SIZE = 5;
    const chunks = [];
    for (let i = 0; i < text.length; i += CHUNK_SIZE) {
      chunks.push(text.slice(i, i + CHUNK_SIZE));
    }
    console.log(`Split ${text.length} replacements into ${chunks.length} chunks`);
    sendProgressUpdate(
      commandId,
      "set_multiple_text_contents",
      "in_progress",
      5,
      // 5% progress for planning phase
      text.length,
      0,
      `Preparing to replace text in ${text.length} nodes using ${chunks.length} chunks`,
      {
        totalReplacements: text.length,
        chunks: chunks.length,
        chunkSize: CHUNK_SIZE
      }
    );
    for (let chunkIndex = 0; chunkIndex < chunks.length; chunkIndex++) {
      const chunk = chunks[chunkIndex];
      console.log(
        `Processing chunk ${chunkIndex + 1}/${chunks.length} with ${chunk.length} replacements`
      );
      sendProgressUpdate(
        commandId,
        "set_multiple_text_contents",
        "in_progress",
        Math.round(5 + chunkIndex / chunks.length * 90),
        // 5-95% for processing
        text.length,
        successCount + failureCount,
        `Processing text replacements chunk ${chunkIndex + 1}/${chunks.length}`,
        {
          currentChunk: chunkIndex + 1,
          totalChunks: chunks.length,
          successCount,
          failureCount
        }
      );
      const chunkPromises = chunk.map(async (replacement) => {
        if (!replacement.nodeId || replacement.text === void 0) {
          console.error(`Missing nodeId or text for replacement`);
          return {
            success: false,
            nodeId: replacement.nodeId || "unknown",
            error: "Missing nodeId or text in replacement entry"
          };
        }
        try {
          console.log(
            `Attempting to replace text in node: ${replacement.nodeId}`
          );
          const textNode = await figma.getNodeByIdAsync(replacement.nodeId);
          if (!textNode) {
            console.error(`Text node not found: ${replacement.nodeId}`);
            return {
              success: false,
              nodeId: replacement.nodeId,
              error: `Node not found: ${replacement.nodeId}`
            };
          }
          if (textNode.type !== "TEXT") {
            console.error(
              `Node is not a text node: ${replacement.nodeId} (type: ${textNode.type})`
            );
            return {
              success: false,
              nodeId: replacement.nodeId,
              error: `Node is not a text node: ${replacement.nodeId} (type: ${textNode.type})`
            };
          }
          const originalText = textNode.characters;
          console.log(`Original text: "${originalText}"`);
          console.log(`Will translate to: "${replacement.text}"`);
          let originalFills;
          try {
            originalFills = JSON.parse(JSON.stringify(textNode.fills));
            textNode.fills = [
              {
                type: "SOLID",
                color: { r: 1, g: 0.5, b: 0 },
                opacity: 0.3
              }
            ];
          } catch (highlightErr) {
            console.error(
              `Error highlighting text node: ${highlightErr.message}`
            );
          }
          await setTextContent({
            nodeId: replacement.nodeId,
            text: replacement.text
          });
          if (originalFills) {
            try {
              await delay(500);
              textNode.fills = originalFills;
            } catch (restoreErr) {
              console.error(`Error restoring fills: ${restoreErr.message}`);
            }
          }
          console.log(
            `Successfully replaced text in node: ${replacement.nodeId}`
          );
          return {
            success: true,
            nodeId: replacement.nodeId,
            originalText,
            translatedText: replacement.text
          };
        } catch (error) {
          console.error(
            `Error replacing text in node ${replacement.nodeId}: ${error.message}`
          );
          return {
            success: false,
            nodeId: replacement.nodeId,
            error: `Error applying replacement: ${error.message}`
          };
        }
      });
      const chunkResults = await Promise.all(chunkPromises);
      chunkResults.forEach((result) => {
        if (result.success) {
          successCount++;
        } else {
          failureCount++;
        }
        results.push(result);
      });
      sendProgressUpdate(
        commandId,
        "set_multiple_text_contents",
        "in_progress",
        Math.round(5 + (chunkIndex + 1) / chunks.length * 90),
        // 5-95% for processing
        text.length,
        successCount + failureCount,
        `Completed chunk ${chunkIndex + 1}/${chunks.length}. ${successCount} successful, ${failureCount} failed so far.`,
        {
          currentChunk: chunkIndex + 1,
          totalChunks: chunks.length,
          successCount,
          failureCount,
          chunkResults
        }
      );
      if (chunkIndex < chunks.length - 1) {
        console.log("Pausing between chunks to avoid overloading Figma...");
        await delay(1e3);
      }
    }
    console.log(
      `Replacement complete: ${successCount} successful, ${failureCount} failed`
    );
    sendProgressUpdate(
      commandId,
      "set_multiple_text_contents",
      "completed",
      100,
      text.length,
      successCount + failureCount,
      `Text replacement complete: ${successCount} successful, ${failureCount} failed`,
      {
        totalReplacements: text.length,
        replacementsApplied: successCount,
        replacementsFailed: failureCount,
        completedInChunks: chunks.length,
        results
      }
    );
    return {
      success: successCount > 0,
      nodeId,
      replacementsApplied: successCount,
      replacementsFailed: failureCount,
      totalReplacements: text.length,
      results,
      completedInChunks: chunks.length,
      commandId
    };
  }
  function generateCommandId() {
    return "cmd_" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  }
  async function getAnnotations(params) {
    try {
      const { nodeId, includeCategories = true } = params;
      let categoriesMap = {};
      if (includeCategories) {
        const categories = await figma.annotations.getAnnotationCategoriesAsync();
        categoriesMap = categories.reduce((map, category) => {
          map[category.id] = {
            id: category.id,
            label: category.label,
            color: category.color,
            isPreset: category.isPreset
          };
          return map;
        }, {});
      }
      if (nodeId) {
        const node = await figma.getNodeByIdAsync(nodeId);
        if (!node) {
          throw new Error(`Node not found: ${nodeId}`);
        }
        if (!("annotations" in node)) {
          throw new Error(`Node type ${node.type} does not support annotations`);
        }
        const mergedAnnotations = [];
        const collect = async (n) => {
          if ("annotations" in n && n.annotations && n.annotations.length > 0) {
            for (const a of n.annotations) {
              mergedAnnotations.push({ nodeId: n.id, annotation: a });
            }
          }
          if ("children" in n) {
            for (const child of n.children) {
              await collect(child);
            }
          }
        };
        await collect(node);
        const result = {
          nodeId: node.id,
          name: node.name,
          annotations: mergedAnnotations
        };
        if (includeCategories) {
          result.categories = Object.values(categoriesMap);
        }
        return result;
      } else {
        const annotations = [];
        const processNode = async (node) => {
          if ("annotations" in node && node.annotations && node.annotations.length > 0) {
            annotations.push({
              nodeId: node.id,
              name: node.name,
              annotations: node.annotations
            });
          }
          if ("children" in node) {
            for (const child of node.children) {
              await processNode(child);
            }
          }
        };
        await processNode(figma.currentPage);
        const result = {
          annotatedNodes: annotations
        };
        if (includeCategories) {
          result.categories = Object.values(categoriesMap);
        }
        return result;
      }
    } catch (error) {
      console.error("Error in getAnnotations:", error);
      throw error;
    }
  }
  async function setAnnotation(params) {
    try {
      console.log("=== setAnnotation Debug Start ===");
      console.log("Input params:", JSON.stringify(params, null, 2));
      const { nodeId, annotationId, labelMarkdown, categoryId, properties } = params;
      if (!nodeId) {
        console.error("Validation failed: Missing nodeId");
        return { success: false, error: "Missing nodeId" };
      }
      if (!labelMarkdown) {
        console.error("Validation failed: Missing labelMarkdown");
        return { success: false, error: "Missing labelMarkdown" };
      }
      console.log("Attempting to get node:", nodeId);
      const node = await figma.getNodeByIdAsync(nodeId);
      console.log("Node lookup result:", {
        id: nodeId,
        found: !!node,
        type: node ? node.type : void 0,
        name: node ? node.name : void 0,
        hasAnnotations: node ? "annotations" in node : false
      });
      if (!node) {
        console.error("Node lookup failed:", nodeId);
        return { success: false, error: `Node not found: ${nodeId}` };
      }
      if (!("annotations" in node)) {
        console.error("Node annotation support check failed:", {
          nodeType: node.type,
          nodeId: node.id
        });
        return {
          success: false,
          error: `Node type ${node.type} does not support annotations`
        };
      }
      const newAnnotation = {
        labelMarkdown
      };
      if (categoryId) {
        console.log("Adding categoryId to annotation:", categoryId);
        newAnnotation.categoryId = categoryId;
      }
      if (properties && Array.isArray(properties) && properties.length > 0) {
        console.log(
          "Adding properties to annotation:",
          JSON.stringify(properties, null, 2)
        );
        newAnnotation.properties = properties;
      }
      console.log("Current node annotations:", node.annotations);
      console.log(
        "Setting new annotation:",
        JSON.stringify(newAnnotation, null, 2)
      );
      node.annotations = [newAnnotation];
      console.log("Updated node annotations:", node.annotations);
      console.log("=== setAnnotation Debug End ===");
      return {
        success: true,
        nodeId: node.id,
        name: node.name,
        annotations: node.annotations
      };
    } catch (error) {
      console.error("=== setAnnotation Error ===");
      console.error("Error details:", {
        message: error.message,
        stack: error.stack,
        params: JSON.stringify(params, null, 2)
      });
      return { success: false, error: error.message };
    }
  }
  async function scanNodesByTypes(params) {
    console.log(`Starting to scan nodes by types from node ID: ${params.nodeId}`);
    const { nodeId, types = [] } = params || {};
    if (!types || types.length === 0) {
      throw new Error("No types specified to search for");
    }
    const node = await figma.getNodeByIdAsync(nodeId);
    if (!node) {
      throw new Error(`Node with ID ${nodeId} not found`);
    }
    const matchingNodes = [];
    const commandId = generateCommandId();
    sendProgressUpdate(
      commandId,
      "scan_nodes_by_types",
      "started",
      0,
      1,
      0,
      `Starting scan of node "${node.name || nodeId}" for types: ${types.join(
        ", "
      )}`,
      null
    );
    await findNodesByTypes(node, types, matchingNodes);
    sendProgressUpdate(
      commandId,
      "scan_nodes_by_types",
      "completed",
      100,
      matchingNodes.length,
      matchingNodes.length,
      `Scan complete. Found ${matchingNodes.length} matching nodes.`,
      { matchingNodes }
    );
    return {
      success: true,
      message: `Found ${matchingNodes.length} matching nodes.`,
      count: matchingNodes.length,
      matchingNodes,
      searchedTypes: types
    };
  }
  async function findNodesByTypes(node, types, matchingNodes = []) {
    if (node.visible === false) return;
    if (types.includes(node.type)) {
      matchingNodes.push({
        id: node.id,
        name: node.name || `Unnamed ${node.type}`,
        type: node.type,
        // Basic bounding box info
        bbox: {
          x: typeof node.x === "number" ? node.x : 0,
          y: typeof node.y === "number" ? node.y : 0,
          width: typeof node.width === "number" ? node.width : 0,
          height: typeof node.height === "number" ? node.height : 0
        }
      });
    }
    if ("children" in node) {
      for (const child of node.children) {
        await findNodesByTypes(child, types, matchingNodes);
      }
    }
  }
  async function setMultipleAnnotations(params) {
    console.log("=== setMultipleAnnotations Debug Start ===");
    console.log("Input params:", JSON.stringify(params, null, 2));
    const { nodeId, annotations } = params;
    if (!annotations || annotations.length === 0) {
      console.error("Validation failed: No annotations provided");
      return { success: false, error: "No annotations provided" };
    }
    console.log(
      `Processing ${annotations.length} annotations for node ${nodeId}`
    );
    const results = [];
    let successCount = 0;
    let failureCount = 0;
    for (let i = 0; i < annotations.length; i++) {
      const annotation = annotations[i];
      console.log(
        `
Processing annotation ${i + 1}/${annotations.length}:`,
        JSON.stringify(annotation, null, 2)
      );
      try {
        console.log("Calling setAnnotation with params:", {
          nodeId: annotation.nodeId,
          labelMarkdown: annotation.labelMarkdown,
          categoryId: annotation.categoryId,
          properties: annotation.properties
        });
        const result = await setAnnotation({
          nodeId: annotation.nodeId,
          labelMarkdown: annotation.labelMarkdown,
          categoryId: annotation.categoryId,
          properties: annotation.properties
        });
        console.log("setAnnotation result:", JSON.stringify(result, null, 2));
        if (result.success) {
          successCount++;
          results.push({ success: true, nodeId: annotation.nodeId });
          console.log(`\u2713 Annotation ${i + 1} applied successfully`);
        } else {
          failureCount++;
          results.push({
            success: false,
            nodeId: annotation.nodeId,
            error: result.error
          });
          console.error(`\u2717 Annotation ${i + 1} failed:`, result.error);
        }
      } catch (error) {
        failureCount++;
        const errorResult = {
          success: false,
          nodeId: annotation.nodeId,
          error: error.message
        };
        results.push(errorResult);
        console.error(`\u2717 Annotation ${i + 1} failed with error:`, error);
        console.error("Error details:", {
          message: error.message,
          stack: error.stack
        });
      }
    }
    const summary = {
      success: successCount > 0,
      annotationsApplied: successCount,
      annotationsFailed: failureCount,
      totalAnnotations: annotations.length,
      results
    };
    console.log("\n=== setMultipleAnnotations Summary ===");
    console.log(JSON.stringify(summary, null, 2));
    console.log("=== setMultipleAnnotations Debug End ===");
    return summary;
  }
  async function deleteMultipleNodes(params) {
    const { nodeIds } = params || {};
    const commandId = generateCommandId();
    if (!nodeIds || !Array.isArray(nodeIds) || nodeIds.length === 0) {
      const errorMsg = "Missing or invalid nodeIds parameter";
      sendProgressUpdate(
        commandId,
        "delete_multiple_nodes",
        "error",
        0,
        0,
        0,
        errorMsg,
        { error: errorMsg }
      );
      throw new Error(errorMsg);
    }
    console.log(`Starting deletion of ${nodeIds.length} nodes`);
    sendProgressUpdate(
      commandId,
      "delete_multiple_nodes",
      "started",
      0,
      nodeIds.length,
      0,
      `Starting deletion of ${nodeIds.length} nodes`,
      { totalNodes: nodeIds.length }
    );
    const results = [];
    let successCount = 0;
    let failureCount = 0;
    const CHUNK_SIZE = 5;
    const chunks = [];
    for (let i = 0; i < nodeIds.length; i += CHUNK_SIZE) {
      chunks.push(nodeIds.slice(i, i + CHUNK_SIZE));
    }
    console.log(`Split ${nodeIds.length} deletions into ${chunks.length} chunks`);
    sendProgressUpdate(
      commandId,
      "delete_multiple_nodes",
      "in_progress",
      5,
      nodeIds.length,
      0,
      `Preparing to delete ${nodeIds.length} nodes using ${chunks.length} chunks`,
      {
        totalNodes: nodeIds.length,
        chunks: chunks.length,
        chunkSize: CHUNK_SIZE
      }
    );
    for (let chunkIndex = 0; chunkIndex < chunks.length; chunkIndex++) {
      const chunk = chunks[chunkIndex];
      console.log(
        `Processing chunk ${chunkIndex + 1}/${chunks.length} with ${chunk.length} nodes`
      );
      sendProgressUpdate(
        commandId,
        "delete_multiple_nodes",
        "in_progress",
        Math.round(5 + chunkIndex / chunks.length * 90),
        nodeIds.length,
        successCount + failureCount,
        `Processing deletion chunk ${chunkIndex + 1}/${chunks.length}`,
        {
          currentChunk: chunkIndex + 1,
          totalChunks: chunks.length,
          successCount,
          failureCount
        }
      );
      const chunkPromises = chunk.map(async (nodeId) => {
        try {
          const node = await figma.getNodeByIdAsync(nodeId);
          if (!node) {
            console.error(`Node not found: ${nodeId}`);
            return {
              success: false,
              nodeId,
              error: `Node not found: ${nodeId}`
            };
          }
          const nodeInfo = {
            id: node.id,
            name: node.name,
            type: node.type
          };
          node.remove();
          console.log(`Successfully deleted node: ${nodeId}`);
          return {
            success: true,
            nodeId,
            nodeInfo
          };
        } catch (error) {
          console.error(`Error deleting node ${nodeId}: ${error.message}`);
          return {
            success: false,
            nodeId,
            error: error.message
          };
        }
      });
      const chunkResults = await Promise.all(chunkPromises);
      chunkResults.forEach((result) => {
        if (result.success) {
          successCount++;
        } else {
          failureCount++;
        }
        results.push(result);
      });
      sendProgressUpdate(
        commandId,
        "delete_multiple_nodes",
        "in_progress",
        Math.round(5 + (chunkIndex + 1) / chunks.length * 90),
        nodeIds.length,
        successCount + failureCount,
        `Completed chunk ${chunkIndex + 1}/${chunks.length}. ${successCount} successful, ${failureCount} failed so far.`,
        {
          currentChunk: chunkIndex + 1,
          totalChunks: chunks.length,
          successCount,
          failureCount,
          chunkResults
        }
      );
      if (chunkIndex < chunks.length - 1) {
        console.log("Pausing between chunks...");
        await delay(1e3);
      }
    }
    console.log(
      `Deletion complete: ${successCount} successful, ${failureCount} failed`
    );
    sendProgressUpdate(
      commandId,
      "delete_multiple_nodes",
      "completed",
      100,
      nodeIds.length,
      successCount + failureCount,
      `Node deletion complete: ${successCount} successful, ${failureCount} failed`,
      {
        totalNodes: nodeIds.length,
        nodesDeleted: successCount,
        nodesFailed: failureCount,
        completedInChunks: chunks.length,
        results
      }
    );
    return {
      success: successCount > 0,
      nodesDeleted: successCount,
      nodesFailed: failureCount,
      totalNodes: nodeIds.length,
      results,
      completedInChunks: chunks.length,
      commandId
    };
  }
  async function getInstanceOverrides(instanceNode = null) {
    console.log("=== getInstanceOverrides called ===");
    let sourceInstance = null;
    if (instanceNode) {
      console.log("Using provided instance node");
      if (instanceNode.type !== "INSTANCE") {
        console.error("Provided node is not an instance");
        figma.notify("Provided node is not a component instance");
        return { success: false, message: "Provided node is not a component instance" };
      }
      sourceInstance = instanceNode;
    } else {
      console.log("No node provided, using current selection");
      const selection = figma.currentPage.selection;
      if (selection.length === 0) {
        console.log("No nodes selected");
        figma.notify("Please select at least one instance");
        return { success: false, message: "No nodes selected" };
      }
      const instances = selection.filter((node) => node.type === "INSTANCE");
      if (instances.length === 0) {
        console.log("No instances found in selection");
        figma.notify("Please select at least one component instance");
        return { success: false, message: "No instances found in selection" };
      }
      sourceInstance = instances[0];
    }
    try {
      console.log(`Getting instance information:`);
      console.log(sourceInstance);
      const overrides = sourceInstance.overrides || [];
      console.log(`  Raw Overrides:`, overrides);
      const mainComponent = await sourceInstance.getMainComponentAsync();
      if (!mainComponent) {
        console.error("Failed to get main component");
        figma.notify("Failed to get main component");
        return { success: false, message: "Failed to get main component" };
      }
      const returnData = {
        success: true,
        message: `Got component information from "${sourceInstance.name}" for overrides.length: ${overrides.length}`,
        sourceInstanceId: sourceInstance.id,
        mainComponentId: mainComponent.id,
        overridesCount: overrides.length
      };
      console.log("Data to return to MCP server:", returnData);
      figma.notify(`Got component information from "${sourceInstance.name}"`);
      return returnData;
    } catch (error) {
      console.error("Error in getInstanceOverrides:", error);
      figma.notify(`Error: ${error.message}`);
      return {
        success: false,
        message: `Error: ${error.message}`
      };
    }
  }
  async function getValidTargetInstances(targetNodeIds) {
    let targetInstances = [];
    if (Array.isArray(targetNodeIds)) {
      if (targetNodeIds.length === 0) {
        return { success: false, message: "No instances provided" };
      }
      for (const targetNodeId of targetNodeIds) {
        const targetNode = await figma.getNodeByIdAsync(targetNodeId);
        if (targetNode && targetNode.type === "INSTANCE") {
          targetInstances.push(targetNode);
        }
      }
      if (targetInstances.length === 0) {
        return { success: false, message: "No valid instances provided" };
      }
    } else {
      return { success: false, message: "Invalid target node IDs provided" };
    }
    return { success: true, message: "Valid target instances provided", targetInstances };
  }
  async function getSourceInstanceData(sourceInstanceId) {
    if (!sourceInstanceId) {
      return { success: false, message: "Missing source instance ID" };
    }
    const sourceInstance = await figma.getNodeByIdAsync(sourceInstanceId);
    if (!sourceInstance) {
      return {
        success: false,
        message: "Source instance not found. The original instance may have been deleted."
      };
    }
    if (sourceInstance.type !== "INSTANCE") {
      return {
        success: false,
        message: "Source node is not a component instance."
      };
    }
    const mainComponent = await sourceInstance.getMainComponentAsync();
    if (!mainComponent) {
      return {
        success: false,
        message: "Failed to get main component from source instance."
      };
    }
    return {
      success: true,
      sourceInstance,
      mainComponent,
      overrides: sourceInstance.overrides || []
    };
  }
  async function setInstanceOverrides(targetInstances, sourceResult) {
    try {
      const { sourceInstance, mainComponent, overrides } = sourceResult;
      console.log(`Processing ${targetInstances.length} instances with ${overrides.length} overrides`);
      console.log(`Source instance: ${sourceInstance.id}, Main component: ${mainComponent.id}`);
      console.log(`Overrides:`, overrides);
      const results = [];
      let totalAppliedCount = 0;
      for (const targetInstance of targetInstances) {
        try {
          try {
            targetInstance.swapComponent(mainComponent);
            console.log(`Swapped component for instance "${targetInstance.name}"`);
          } catch (error) {
            console.error(`Error swapping component for instance "${targetInstance.name}":`, error);
            results.push({
              success: false,
              instanceId: targetInstance.id,
              instanceName: targetInstance.name,
              message: `Error: ${error.message}`
            });
          }
          let appliedCount = 0;
          for (const override of overrides) {
            if (!override.id || !override.overriddenFields || override.overriddenFields.length === 0) {
              continue;
            }
            const overrideNodeId = override.id.replace(sourceInstance.id, targetInstance.id);
            const overrideNode = await figma.getNodeByIdAsync(overrideNodeId);
            if (!overrideNode) {
              console.log(`Override node not found: ${overrideNodeId}`);
              continue;
            }
            const sourceNode = await figma.getNodeByIdAsync(override.id);
            if (!sourceNode) {
              console.log(`Source node not found: ${override.id}`);
              continue;
            }
            let fieldApplied = false;
            for (const field of override.overriddenFields) {
              try {
                if (field === "componentProperties") {
                  if (sourceNode.componentProperties && overrideNode.componentProperties) {
                    const properties = {};
                    for (const key in sourceNode.componentProperties) {
                      if (sourceNode.componentProperties[key].type === "INSTANCE_SWAP") {
                        properties[key] = sourceNode.componentProperties[key].value;
                      } else {
                        properties[key] = sourceNode.componentProperties[key].value;
                      }
                    }
                    overrideNode.setProperties(properties);
                    fieldApplied = true;
                  }
                } else if (field === "characters" && overrideNode.type === "TEXT") {
                  await figma.loadFontAsync(overrideNode.fontName);
                  overrideNode.characters = sourceNode.characters;
                  fieldApplied = true;
                } else if (field in overrideNode) {
                  overrideNode[field] = sourceNode[field];
                  fieldApplied = true;
                }
              } catch (fieldError) {
                console.error(`Error applying field ${field}:`, fieldError);
              }
            }
            if (fieldApplied) {
              appliedCount++;
            }
          }
          if (appliedCount > 0) {
            totalAppliedCount += appliedCount;
            results.push({
              success: true,
              instanceId: targetInstance.id,
              instanceName: targetInstance.name,
              appliedCount
            });
            console.log(`Applied ${appliedCount} overrides to "${targetInstance.name}"`);
          } else {
            results.push({
              success: false,
              instanceId: targetInstance.id,
              instanceName: targetInstance.name,
              message: "No overrides were applied"
            });
          }
        } catch (instanceError) {
          console.error(`Error processing instance "${targetInstance.name}":`, instanceError);
          results.push({
            success: false,
            instanceId: targetInstance.id,
            instanceName: targetInstance.name,
            message: `Error: ${instanceError.message}`
          });
        }
      }
      if (totalAppliedCount > 0) {
        const instanceCount = results.filter((r) => r.success).length;
        const message = `Applied ${totalAppliedCount} overrides to ${instanceCount} instances`;
        figma.notify(message);
        return {
          success: true,
          message,
          totalCount: totalAppliedCount,
          results
        };
      } else {
        const message = "No overrides applied to any instance";
        figma.notify(message);
        return { success: false, message, results };
      }
    } catch (error) {
      console.error("Error in setInstanceOverrides:", error);
      const message = `Error: ${error.message}`;
      figma.notify(message);
      return { success: false, message };
    }
  }
  async function setLayoutMode(params) {
    const { nodeId, layoutMode = "NONE", layoutWrap = "NO_WRAP" } = params || {};
    const node = await figma.getNodeByIdAsync(nodeId);
    if (!node) {
      throw new Error(`Node with ID ${nodeId} not found`);
    }
    if (node.type !== "FRAME" && node.type !== "COMPONENT" && node.type !== "COMPONENT_SET" && node.type !== "INSTANCE") {
      throw new Error(`Node type ${node.type} does not support layoutMode`);
    }
    node.layoutMode = layoutMode;
    if (layoutMode !== "NONE") {
      node.layoutWrap = layoutWrap;
    }
    return {
      id: node.id,
      name: node.name,
      layoutMode: node.layoutMode,
      layoutWrap: node.layoutWrap
    };
  }
  async function setPadding(params) {
    const { nodeId, paddingTop, paddingRight, paddingBottom, paddingLeft } = params || {};
    const node = await figma.getNodeByIdAsync(nodeId);
    if (!node) {
      throw new Error(`Node with ID ${nodeId} not found`);
    }
    if (node.type !== "FRAME" && node.type !== "COMPONENT" && node.type !== "COMPONENT_SET" && node.type !== "INSTANCE") {
      throw new Error(`Node type ${node.type} does not support padding`);
    }
    if (node.layoutMode === "NONE") {
      throw new Error(
        "Padding can only be set on auto-layout frames (layoutMode must not be NONE)"
      );
    }
    if (paddingTop !== void 0) node.paddingTop = paddingTop;
    if (paddingRight !== void 0) node.paddingRight = paddingRight;
    if (paddingBottom !== void 0) node.paddingBottom = paddingBottom;
    if (paddingLeft !== void 0) node.paddingLeft = paddingLeft;
    return {
      id: node.id,
      name: node.name,
      paddingTop: node.paddingTop,
      paddingRight: node.paddingRight,
      paddingBottom: node.paddingBottom,
      paddingLeft: node.paddingLeft
    };
  }
  async function setAxisAlign(params) {
    const { nodeId, primaryAxisAlignItems, counterAxisAlignItems } = params || {};
    const node = await figma.getNodeByIdAsync(nodeId);
    if (!node) {
      throw new Error(`Node with ID ${nodeId} not found`);
    }
    if (node.type !== "FRAME" && node.type !== "COMPONENT" && node.type !== "COMPONENT_SET" && node.type !== "INSTANCE") {
      throw new Error(`Node type ${node.type} does not support axis alignment`);
    }
    if (node.layoutMode === "NONE") {
      throw new Error(
        "Axis alignment can only be set on auto-layout frames (layoutMode must not be NONE)"
      );
    }
    if (primaryAxisAlignItems !== void 0) {
      if (!["MIN", "MAX", "CENTER", "SPACE_BETWEEN"].includes(primaryAxisAlignItems)) {
        throw new Error(
          "Invalid primaryAxisAlignItems value. Must be one of: MIN, MAX, CENTER, SPACE_BETWEEN"
        );
      }
      node.primaryAxisAlignItems = primaryAxisAlignItems;
    }
    if (counterAxisAlignItems !== void 0) {
      if (!["MIN", "MAX", "CENTER", "BASELINE"].includes(counterAxisAlignItems)) {
        throw new Error(
          "Invalid counterAxisAlignItems value. Must be one of: MIN, MAX, CENTER, BASELINE"
        );
      }
      if (counterAxisAlignItems === "BASELINE" && node.layoutMode !== "HORIZONTAL") {
        throw new Error(
          "BASELINE alignment is only valid for horizontal auto-layout frames"
        );
      }
      node.counterAxisAlignItems = counterAxisAlignItems;
    }
    return {
      id: node.id,
      name: node.name,
      primaryAxisAlignItems: node.primaryAxisAlignItems,
      counterAxisAlignItems: node.counterAxisAlignItems,
      layoutMode: node.layoutMode
    };
  }
  async function setLayoutSizing(params) {
    const { nodeId, layoutSizingHorizontal, layoutSizingVertical } = params || {};
    const node = await figma.getNodeByIdAsync(nodeId);
    if (!node) {
      throw new Error(`Node with ID ${nodeId} not found`);
    }
    if (node.type !== "FRAME" && node.type !== "COMPONENT" && node.type !== "COMPONENT_SET" && node.type !== "INSTANCE") {
      throw new Error(`Node type ${node.type} does not support layout sizing`);
    }
    if (node.layoutMode === "NONE") {
      throw new Error(
        "Layout sizing can only be set on auto-layout frames (layoutMode must not be NONE)"
      );
    }
    if (layoutSizingHorizontal !== void 0) {
      if (!["FIXED", "HUG", "FILL"].includes(layoutSizingHorizontal)) {
        throw new Error(
          "Invalid layoutSizingHorizontal value. Must be one of: FIXED, HUG, FILL"
        );
      }
      if (layoutSizingHorizontal === "HUG" && !["FRAME", "TEXT"].includes(node.type)) {
        throw new Error(
          "HUG sizing is only valid on auto-layout frames and text nodes"
        );
      }
      if (layoutSizingHorizontal === "FILL" && (!node.parent || node.parent.layoutMode === "NONE")) {
        throw new Error("FILL sizing is only valid on auto-layout children");
      }
      node.layoutSizingHorizontal = layoutSizingHorizontal;
    }
    if (layoutSizingVertical !== void 0) {
      if (!["FIXED", "HUG", "FILL"].includes(layoutSizingVertical)) {
        throw new Error(
          "Invalid layoutSizingVertical value. Must be one of: FIXED, HUG, FILL"
        );
      }
      if (layoutSizingVertical === "HUG" && !["FRAME", "TEXT"].includes(node.type)) {
        throw new Error(
          "HUG sizing is only valid on auto-layout frames and text nodes"
        );
      }
      if (layoutSizingVertical === "FILL" && (!node.parent || node.parent.layoutMode === "NONE")) {
        throw new Error("FILL sizing is only valid on auto-layout children");
      }
      node.layoutSizingVertical = layoutSizingVertical;
    }
    return {
      id: node.id,
      name: node.name,
      layoutSizingHorizontal: node.layoutSizingHorizontal,
      layoutSizingVertical: node.layoutSizingVertical,
      layoutMode: node.layoutMode
    };
  }
  async function setItemSpacing(params) {
    const { nodeId, itemSpacing, counterAxisSpacing } = params || {};
    if (itemSpacing === void 0 && counterAxisSpacing === void 0) {
      throw new Error("At least one of itemSpacing or counterAxisSpacing must be provided");
    }
    const node = await figma.getNodeByIdAsync(nodeId);
    if (!node) {
      throw new Error(`Node with ID ${nodeId} not found`);
    }
    if (node.type !== "FRAME" && node.type !== "COMPONENT" && node.type !== "COMPONENT_SET" && node.type !== "INSTANCE") {
      throw new Error(`Node type ${node.type} does not support item spacing`);
    }
    if (node.layoutMode === "NONE") {
      throw new Error(
        "Item spacing can only be set on auto-layout frames (layoutMode must not be NONE)"
      );
    }
    if (itemSpacing !== void 0) {
      if (typeof itemSpacing !== "number") {
        throw new Error("Item spacing must be a number");
      }
      node.itemSpacing = itemSpacing;
    }
    if (counterAxisSpacing !== void 0) {
      if (typeof counterAxisSpacing !== "number") {
        throw new Error("Counter axis spacing must be a number");
      }
      if (node.layoutWrap !== "WRAP") {
        throw new Error(
          "Counter axis spacing can only be set on frames with layoutWrap set to WRAP"
        );
      }
      node.counterAxisSpacing = counterAxisSpacing;
    }
    return {
      id: node.id,
      name: node.name,
      itemSpacing: node.itemSpacing || void 0,
      counterAxisSpacing: node.counterAxisSpacing || void 0,
      layoutMode: node.layoutMode,
      layoutWrap: node.layoutWrap
    };
  }
  async function setDefaultConnector(params) {
    const { connectorId } = params || {};
    if (connectorId) {
      const node = await figma.getNodeByIdAsync(connectorId);
      if (!node) {
        throw new Error(`Connector node not found with ID: ${connectorId}`);
      }
      if (node.type !== "CONNECTOR") {
        throw new Error(`Node is not a connector: ${connectorId}`);
      }
      await figma.clientStorage.setAsync("defaultConnectorId", connectorId);
      return {
        success: true,
        message: `Default connector set to: ${connectorId}`,
        connectorId
      };
    } else {
      try {
        const existingConnectorId = await figma.clientStorage.getAsync("defaultConnectorId");
        if (existingConnectorId) {
          try {
            const existingConnector = await figma.getNodeByIdAsync(existingConnectorId);
            if (existingConnector && existingConnector.type === "CONNECTOR") {
              return {
                success: true,
                message: `Default connector is already set to: ${existingConnectorId}`,
                connectorId: existingConnectorId,
                exists: true
              };
            } else {
              console.log(`Stored connector ID ${existingConnectorId} is no longer valid, finding a new connector...`);
            }
          } catch (error) {
            console.log(`Error finding stored connector: ${error.message}. Will try to set a new one.`);
          }
        }
      } catch (error) {
        console.log(`Error checking for existing connector: ${error.message}`);
      }
      try {
        const currentPageConnectors = figma.currentPage.findAllWithCriteria({ types: ["CONNECTOR"] });
        if (currentPageConnectors && currentPageConnectors.length > 0) {
          const foundConnector = currentPageConnectors[0];
          const autoFoundId = foundConnector.id;
          await figma.clientStorage.setAsync("defaultConnectorId", autoFoundId);
          return {
            success: true,
            message: `Automatically found and set default connector to: ${autoFoundId}`,
            connectorId: autoFoundId,
            autoSelected: true
          };
        } else {
          throw new Error("No connector found in the current page. Please create a connector in Figma first or specify a connector ID.");
        }
      } catch (error) {
        throw new Error(`Failed to find a connector: ${error.message}`);
      }
    }
  }
  async function createCursorNode(targetNodeId) {
    const svgString = `<svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M16 8V35.2419L22 28.4315L27 39.7823C27 39.7823 28.3526 40.2722 29 39.7823C29.6474 39.2924 30.2913 38.3057 30 37.5121C28.6247 33.7654 25 26.1613 25 26.1613H32L16 8Z" fill="#202125" />
  </svg>`;
    try {
      const targetNode = await figma.getNodeByIdAsync(targetNodeId);
      if (!targetNode) throw new Error("Target node not found");
      let parentNodeId = targetNodeId.includes(";") ? targetNodeId.split(";")[0] : targetNodeId;
      if (!parentNodeId) throw new Error("Could not determine parent node ID");
      let parentNode = await figma.getNodeByIdAsync(parentNodeId);
      if (!parentNode) throw new Error("Parent node not found");
      if (parentNode.type === "INSTANCE" || parentNode.type === "COMPONENT" || parentNode.type === "COMPONENT_SET") {
        parentNode = parentNode.parent;
        if (!parentNode) throw new Error("Parent node not found");
      }
      const importedNode = await figma.createNodeFromSvg(svgString);
      if (!importedNode || !importedNode.id) {
        throw new Error("Failed to create imported cursor node");
      }
      importedNode.name = "TTF_Connector / Mouse Cursor";
      importedNode.resize(48, 48);
      const cursorNode = importedNode.findOne((node) => node.type === "VECTOR");
      if (cursorNode) {
        cursorNode.fills = [{
          type: "SOLID",
          color: { r: 0, g: 0, b: 0 },
          opacity: 1
        }];
        cursorNode.strokes = [{
          type: "SOLID",
          color: { r: 1, g: 1, b: 1 },
          opacity: 1
        }];
        cursorNode.strokeWeight = 2;
        cursorNode.strokeAlign = "OUTSIDE";
        cursorNode.effects = [{
          type: "DROP_SHADOW",
          color: { r: 0, g: 0, b: 0, a: 0.3 },
          offset: { x: 1, y: 1 },
          radius: 2,
          spread: 0,
          visible: true,
          blendMode: "NORMAL"
        }];
      }
      parentNode.appendChild(importedNode);
      if ("layoutMode" in parentNode && parentNode.layoutMode !== "NONE") {
        importedNode.layoutPositioning = "ABSOLUTE";
      }
      if (targetNode.absoluteBoundingBox && parentNode.absoluteBoundingBox) {
        console.log("targetNode.absoluteBoundingBox", targetNode.absoluteBoundingBox);
        console.log("parentNode.absoluteBoundingBox", parentNode.absoluteBoundingBox);
        importedNode.x = targetNode.absoluteBoundingBox.x - parentNode.absoluteBoundingBox.x + targetNode.absoluteBoundingBox.width / 2 - 48 / 2;
        importedNode.y = targetNode.absoluteBoundingBox.y - parentNode.absoluteBoundingBox.y + targetNode.absoluteBoundingBox.height / 2 - 48 / 2;
      } else if ("x" in targetNode && "y" in targetNode && "width" in targetNode && "height" in targetNode) {
        console.log("targetNode.x/y/width/height", targetNode.x, targetNode.y, targetNode.width, targetNode.height);
        importedNode.x = targetNode.x + targetNode.width / 2 - 48 / 2;
        importedNode.y = targetNode.y + targetNode.height / 2 - 48 / 2;
      } else {
        if ("x" in targetNode && "y" in targetNode) {
          console.log("Fallback to targetNode x/y");
          importedNode.x = targetNode.x;
          importedNode.y = targetNode.y;
        } else {
          console.log("Fallback to (0,0)");
          importedNode.x = 0;
          importedNode.y = 0;
        }
      }
      console.log("importedNode", importedNode);
      return { id: importedNode.id, node: importedNode };
    } catch (error) {
      console.error("Error creating cursor from SVG:", error);
      return { id: null, node: null, error: error.message };
    }
  }
  async function createConnections(params) {
    if (!params || !params.connections || !Array.isArray(params.connections)) {
      throw new Error("Missing or invalid connections parameter");
    }
    const { connections } = params;
    const commandId = generateCommandId();
    sendProgressUpdate(
      commandId,
      "create_connections",
      "started",
      0,
      connections.length,
      0,
      `Starting to create ${connections.length} connections`
    );
    const defaultConnectorId = await figma.clientStorage.getAsync("defaultConnectorId");
    if (!defaultConnectorId) {
      throw new Error('No default connector set. Please try one of the following options to create connections:\n1. Create a connector in FigJam and copy/paste it to your current page, then run the "set_default_connector" command.\n2. Select an existing connector on the current page, then run the "set_default_connector" command.');
    }
    const defaultConnector = await figma.getNodeByIdAsync(defaultConnectorId);
    if (!defaultConnector) {
      throw new Error(`Default connector not found with ID: ${defaultConnectorId}`);
    }
    if (defaultConnector.type !== "CONNECTOR") {
      throw new Error(`Node is not a connector: ${defaultConnectorId}`);
    }
    const results = [];
    let processedCount = 0;
    const totalCount = connections.length;
    let fontLoaded = false;
    for (let i = 0; i < connections.length; i++) {
      try {
        const { startNodeId: originalStartId, endNodeId: originalEndId, text } = connections[i];
        let startId = originalStartId;
        let endId = originalEndId;
        if (startId.includes(";")) {
          console.log(`Nested start node detected: ${startId}. Creating cursor node.`);
          const cursorResult = await createCursorNode(startId);
          if (!cursorResult || !cursorResult.id) {
            throw new Error(`Failed to create cursor node for nested start node: ${startId}`);
          }
          startId = cursorResult.id;
        }
        const startNode = await figma.getNodeByIdAsync(startId);
        if (!startNode) throw new Error(`Start node not found with ID: ${startId}`);
        if (endId.includes(";")) {
          console.log(`Nested end node detected: ${endId}. Creating cursor node.`);
          const cursorResult = await createCursorNode(endId);
          if (!cursorResult || !cursorResult.id) {
            throw new Error(`Failed to create cursor node for nested end node: ${endId}`);
          }
          endId = cursorResult.id;
        }
        const endNode = await figma.getNodeByIdAsync(endId);
        if (!endNode) throw new Error(`End node not found with ID: ${endId}`);
        const clonedConnector = defaultConnector.clone();
        clonedConnector.name = `TTF_Connector/${startNode.id}/${endNode.id}`;
        clonedConnector.connectorStart = {
          endpointNodeId: startId,
          magnet: "AUTO"
        };
        clonedConnector.connectorEnd = {
          endpointNodeId: endId,
          magnet: "AUTO"
        };
        if (text) {
          try {
            try {
              if (defaultConnector.text && defaultConnector.text.fontName) {
                const fontName = defaultConnector.text.fontName;
                await figma.loadFontAsync(fontName);
                clonedConnector.text.fontName = fontName;
              } else {
                await figma.loadFontAsync({ family: "Inter", style: "Regular" });
              }
            } catch (fontError) {
              try {
                await figma.loadFontAsync({ family: "Inter", style: "Medium" });
              } catch (mediumFontError) {
                try {
                  await figma.loadFontAsync({ family: "System", style: "Regular" });
                } catch (systemFontError) {
                  throw new Error(`Failed to load any font: ${fontError.message}`);
                }
              }
            }
            clonedConnector.text.characters = text;
          } catch (textError) {
            console.error("Error setting text:", textError);
            results.push({
              id: clonedConnector.id,
              startNodeId,
              endNodeId,
              text: "",
              textError: textError.message
            });
            continue;
          }
        }
        results.push({
          id: clonedConnector.id,
          originalStartNodeId: originalStartId,
          originalEndNodeId: originalEndId,
          usedStartNodeId: startId,
          // ID actually used for connection
          usedEndNodeId: endId,
          // ID actually used for connection
          text: text || ""
        });
        processedCount++;
        sendProgressUpdate(
          commandId,
          "create_connections",
          "in_progress",
          processedCount / totalCount,
          totalCount,
          processedCount,
          `Created connection ${processedCount}/${totalCount}`
        );
      } catch (error) {
        console.error("Error creating connection", error);
        processedCount++;
        sendProgressUpdate(
          commandId,
          "create_connections",
          "in_progress",
          processedCount / totalCount,
          totalCount,
          processedCount,
          `Error creating connection: ${error.message}`
        );
        results.push({
          error: error.message,
          connectionInfo: connections[i]
        });
      }
    }
    sendProgressUpdate(
      commandId,
      "create_connections",
      "completed",
      1,
      totalCount,
      totalCount,
      `Completed creating ${results.length} connections`
    );
    return {
      success: true,
      count: results.length,
      connections: results
    };
  }
  async function setFocus(params) {
    if (!params || !params.nodeId) {
      throw new Error("Missing nodeId parameter");
    }
    const node = await figma.getNodeByIdAsync(params.nodeId);
    if (!node) {
      throw new Error(`Node with ID ${params.nodeId} not found`);
    }
    figma.currentPage.selection = [node];
    figma.viewport.scrollAndZoomIntoView([node]);
    return {
      success: true,
      name: node.name,
      id: node.id,
      message: `Focused on node "${node.name}"`
    };
  }
  async function setSelections(params) {
    if (!params || !params.nodeIds || !Array.isArray(params.nodeIds)) {
      throw new Error("Missing or invalid nodeIds parameter");
    }
    if (params.nodeIds.length === 0) {
      throw new Error("nodeIds array cannot be empty");
    }
    const nodes = [];
    const notFoundIds = [];
    for (const nodeId of params.nodeIds) {
      const node = await figma.getNodeByIdAsync(nodeId);
      if (node) {
        nodes.push(node);
      } else {
        notFoundIds.push(nodeId);
      }
    }
    if (nodes.length === 0) {
      throw new Error(`No valid nodes found for the provided IDs: ${params.nodeIds.join(", ")}`);
    }
    figma.currentPage.selection = nodes;
    figma.viewport.scrollAndZoomIntoView(nodes);
    const selectedNodes = nodes.map((node) => ({
      name: node.name,
      id: node.id
    }));
    return {
      success: true,
      count: nodes.length,
      selectedNodes,
      notFoundIds,
      message: `Selected ${nodes.length} nodes${notFoundIds.length > 0 ? ` (${notFoundIds.length} not found)` : ""}`
    };
  }
  var setCharacters, setCharactersWithStrictMatchFont, getDelimiterPos, buildLinearOrder, setCharactersWithSmartMatchFont;
  var init_mcp_commands = __esm({
    "src/mcp-commands.ts"() {
      "use strict";
      setCharacters = async (node, characters, options) => {
        const fallbackFont = options && options.fallbackFont || {
          family: "Inter",
          style: "Regular"
        };
        try {
          if (node.fontName === figma.mixed) {
            if (options && options.smartStrategy === "prevail") {
              const fontHashTree = {};
              for (let i = 1; i < node.characters.length; i++) {
                const charFont = node.getRangeFontName(i - 1, i);
                const key = `${charFont.family}::${charFont.style}`;
                fontHashTree[key] = fontHashTree[key] ? fontHashTree[key] + 1 : 1;
              }
              const prevailedTreeItem = Object.entries(fontHashTree).sort(
                (a, b) => b[1] - a[1]
              )[0];
              const [family, style] = prevailedTreeItem[0].split("::");
              const prevailedFont = {
                family,
                style
              };
              await figma.loadFontAsync(prevailedFont);
              node.fontName = prevailedFont;
            } else if (options && options.smartStrategy === "strict") {
              return setCharactersWithStrictMatchFont(node, characters, fallbackFont);
            } else if (options && options.smartStrategy === "experimental") {
              return setCharactersWithSmartMatchFont(node, characters, fallbackFont);
            } else {
              const firstCharFont = node.getRangeFontName(0, 1);
              await figma.loadFontAsync(firstCharFont);
              node.fontName = firstCharFont;
            }
          } else {
            await figma.loadFontAsync({
              family: node.fontName.family,
              style: node.fontName.style
            });
          }
        } catch (err) {
          console.warn(
            `Failed to load "${node.fontName["family"]} ${node.fontName["style"]}" font and replaced with fallback "${fallbackFont.family} ${fallbackFont.style}"`,
            err
          );
          await figma.loadFontAsync(fallbackFont);
          node.fontName = fallbackFont;
        }
        try {
          node.characters = characters;
          return true;
        } catch (err) {
          console.warn(`Failed to set characters. Skipped.`, err);
          return false;
        }
      };
      setCharactersWithStrictMatchFont = async (node, characters, fallbackFont) => {
        const fontHashTree = {};
        for (let i = 1; i < node.characters.length; i++) {
          const startIdx = i - 1;
          const startCharFont = node.getRangeFontName(startIdx, i);
          const startCharFontVal = `${startCharFont.family}::${startCharFont.style}`;
          while (i < node.characters.length) {
            i++;
            const charFont = node.getRangeFontName(i - 1, i);
            if (startCharFontVal !== `${charFont.family}::${charFont.style}`) {
              break;
            }
          }
          fontHashTree[`${startIdx}_${i}`] = startCharFontVal;
        }
        await figma.loadFontAsync(fallbackFont);
        node.fontName = fallbackFont;
        node.characters = characters;
        console.log(fontHashTree);
        await Promise.all(
          Object.keys(fontHashTree).map(async (range) => {
            console.log(range, fontHashTree[range]);
            const [start, end] = range.split("_");
            const [family, style] = fontHashTree[range].split("::");
            const matchedFont = {
              family,
              style
            };
            await figma.loadFontAsync(matchedFont);
            return node.setRangeFontName(Number(start), Number(end), matchedFont);
          })
        );
        return true;
      };
      getDelimiterPos = (str, delimiter, startIdx = 0, endIdx = str.length) => {
        const indices = [];
        let temp = startIdx;
        for (let i = startIdx; i < endIdx; i++) {
          if (str[i] === delimiter && i + startIdx !== endIdx && temp !== i + startIdx) {
            indices.push([temp, i + startIdx]);
            temp = i + startIdx + 1;
          }
        }
        temp !== endIdx && indices.push([temp, endIdx]);
        return indices.filter(Boolean);
      };
      buildLinearOrder = (node) => {
        const fontTree = [];
        const newLinesPos = getDelimiterPos(node.characters, "\n");
        newLinesPos.forEach(([newLinesRangeStart, newLinesRangeEnd], n) => {
          const newLinesRangeFont = node.getRangeFontName(
            newLinesRangeStart,
            newLinesRangeEnd
          );
          if (newLinesRangeFont === figma.mixed) {
            const spacesPos = getDelimiterPos(
              node.characters,
              " ",
              newLinesRangeStart,
              newLinesRangeEnd
            );
            spacesPos.forEach(([spacesRangeStart, spacesRangeEnd], s) => {
              const spacesRangeFont = node.getRangeFontName(
                spacesRangeStart,
                spacesRangeEnd
              );
              if (spacesRangeFont === figma.mixed) {
                const spacesRangeFont2 = node.getRangeFontName(
                  spacesRangeStart,
                  spacesRangeStart[0]
                );
                fontTree.push({
                  start: spacesRangeStart,
                  delimiter: " ",
                  family: spacesRangeFont2.family,
                  style: spacesRangeFont2.style
                });
              } else {
                fontTree.push({
                  start: spacesRangeStart,
                  delimiter: " ",
                  family: spacesRangeFont.family,
                  style: spacesRangeFont.style
                });
              }
            });
          } else {
            fontTree.push({
              start: newLinesRangeStart,
              delimiter: "\n",
              family: newLinesRangeFont.family,
              style: newLinesRangeFont.style
            });
          }
        });
        return fontTree.sort((a, b) => +a.start - +b.start).map(({ family, style, delimiter }) => ({ family, style, delimiter }));
      };
      setCharactersWithSmartMatchFont = async (node, characters, fallbackFont) => {
        const rangeTree = buildLinearOrder(node);
        const fontsToLoad = uniqBy(
          rangeTree,
          ({ family, style }) => `${family}::${style}`
        ).map(({ family, style }) => ({
          family,
          style
        }));
        await Promise.all([...fontsToLoad, fallbackFont].map(figma.loadFontAsync));
        node.fontName = fallbackFont;
        node.characters = characters;
        let prevPos = 0;
        rangeTree.forEach(({ family, style, delimiter }) => {
          if (prevPos < node.characters.length) {
            const delimeterPos = node.characters.indexOf(delimiter, prevPos);
            const endPos = delimeterPos > prevPos ? delimeterPos : node.characters.length;
            const matchedFont = {
              family,
              style
            };
            node.setRangeFontName(prevPos, endPos, matchedFont);
            prevPos = endPos + 1;
          }
        });
        return true;
      };
    }
  });

  // src/code.ts
  var require_code = __commonJS({
    "src/code.ts"() {
      init_mcp_commands();
      var H_GAP = 80;
      var V_GAP = 160;
      var SECTION_PADDING = 100;
      var TOAST_TIME = 5e3;
      function sendStatus(text, status, working, sticky) {
        figma.ui.postMessage({ type: "status", text, status, working: !!working });
        if (!text) return;
        const opts = { timeout: sticky ? Infinity : TOAST_TIME };
        if (status === "error") opts.error = true;
        figma.notify(text, opts);
      }
      async function findDarkMode() {
        const collections = await figma.variables.getLocalVariableCollectionsAsync();
        for (const collection of collections) {
          const darkMode = collection.modes.find(
            (m) => m.name.toLowerCase() === "dark"
          );
          if (darkMode) {
            return { collection, modeId: darkMode.modeId };
          }
        }
        const checkedIds = new Set(collections.map((c) => c.id));
        const queue = [...figma.currentPage.selection];
        let checked = 0;
        while (queue.length > 0 && checked < 50) {
          const node = queue.shift();
          checked++;
          if ("boundVariables" in node) {
            const bv = node.boundVariables;
            if (bv) {
              for (const val of Object.values(bv)) {
                const bindings = Array.isArray(val) ? val : val ? [val] : [];
                for (const b of bindings) {
                  if (!(b == null ? void 0 : b.id)) continue;
                  try {
                    const v = await figma.variables.getVariableByIdAsync(b.id);
                    if (!v || checkedIds.has(v.variableCollectionId)) continue;
                    checkedIds.add(v.variableCollectionId);
                    const col = await figma.variables.getVariableCollectionByIdAsync(v.variableCollectionId);
                    if (col) {
                      const dark = col.modes.find((m) => m.name.toLowerCase() === "dark");
                      if (dark) return { collection: col, modeId: dark.modeId };
                    }
                  } catch (_e) {
                  }
                }
              }
            }
          }
          if ("children" in node) {
            for (const child of node.children) {
              queue.push(child);
            }
          }
        }
        return null;
      }
      async function findVariable(name) {
        const allVars = await figma.variables.getLocalVariablesAsync();
        const search = (vars) => {
          const exact = vars.find((v) => v.name === name);
          if (exact) return exact;
          const byEnd = vars.find((v) => v.name.endsWith("/" + name));
          if (byEnd) return byEnd;
          const partial = vars.find((v) => v.name.toLowerCase().includes(name.toLowerCase()));
          return partial != null ? partial : null;
        };
        const found = search(allVars);
        if (found) return found;
        try {
          const libCollections = await figma.teamLibrary.getAvailableLibraryVariableCollectionsAsync();
          for (const libCol of libCollections) {
            const libVars = await figma.teamLibrary.getVariablesInLibraryCollectionAsync(libCol.key);
            const match = search(libVars);
            if (match) {
              return await figma.variables.importVariableByKeyAsync(match.key);
            }
          }
          figma.notify(`\u26A0 "${name}" not found (${allVars.length} local, ${libCollections.length} libs)`, { timeout: 5e3 });
        } catch (e) {
          figma.notify(`\u26A0 Library search error: ${e}`, { timeout: 5e3 });
        }
        return null;
      }
      function detectOrientation(frames) {
        if (frames.length < 2) return "horizontal";
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        for (const f of frames) {
          const cx = f.x + f.width / 2;
          const cy = f.y + f.height / 2;
          if (cx < minX) minX = cx;
          if (cx > maxX) maxX = cx;
          if (cy < minY) minY = cy;
          if (cy > maxY) maxY = cy;
        }
        return maxY - minY > maxX - minX ? "vertical" : "horizontal";
      }
      function placeDarkCopy(dark, light, orientation) {
        if (orientation === "horizontal") {
          dark.x = light.x;
          dark.y = light.y + light.height + V_GAP;
        } else {
          dark.x = light.x + light.width + H_GAP;
          dark.y = light.y;
        }
      }
      async function wrapToNewSelection(withDark = true) {
        const selection = [...figma.currentPage.selection];
        if (selection.length === 0) {
          sendStatus("Select frames", "error");
          return;
        }
        if (selection.some((n) => n.type === "SECTION")) {
          sendStatus("Use Fix Selection for sections", "error");
          return;
        }
        const allDark = selection.every((n) => n.name.endsWith(" \u2014 Dark"));
        if (allDark) {
          sendStatus("Select light frames only", "error");
          return;
        }
        const allNames = new Set(selection.map((n) => n.name));
        const lightFrames = [];
        const existingDarkFrames = [];
        for (const node of selection) {
          if (node.name.endsWith(" \u2014 Dark") && allNames.has(node.name.replace(/ — Dark$/, ""))) {
            existingDarkFrames.push(node);
          } else {
            lightFrames.push(node);
          }
        }
        if (lightFrames.length === 0) {
          sendStatus("No light frames", "error");
          return;
        }
        const orientation = detectOrientation(lightFrames);
        let baseX = Infinity, baseY = Infinity;
        for (const f of lightFrames) {
          if (f.x < baseX) baseX = f.x;
          if (f.y < baseY) baseY = f.y;
        }
        if (orientation === "horizontal") {
          lightFrames.sort((a, b) => a.x - b.x);
          let nextX = baseX;
          for (const frame of lightFrames) {
            frame.x = nextX;
            frame.y = baseY;
            nextX = nextX + frame.width + H_GAP;
          }
        } else {
          lightFrames.sort((a, b) => a.y - b.y);
          let nextY = baseY;
          for (const frame of lightFrames) {
            frame.x = baseX;
            frame.y = nextY;
            nextY = nextY + frame.height + V_GAP;
          }
        }
        const dark = withDark ? await findDarkMode() : null;
        let allDarkFrames = [];
        if (dark) {
          const existingDarkByLightName = /* @__PURE__ */ new Map();
          for (const df of existingDarkFrames) {
            const lightName = df.name.replace(/ — Dark$/, "");
            existingDarkByLightName.set(lightName, df);
          }
          for (const lightFrame of lightFrames) {
            const darkFrame = existingDarkByLightName.get(lightFrame.name);
            if (darkFrame) {
              placeDarkCopy(darkFrame, lightFrame, orientation);
            }
          }
          const newDarkFrames = [];
          for (const frame of lightFrames) {
            if (existingDarkByLightName.has(frame.name)) continue;
            if (!("clone" in frame)) continue;
            const clone = frame.clone();
            placeDarkCopy(clone, frame, orientation);
            clone.setExplicitVariableModeForCollection(dark.collection, dark.modeId);
            clone.name = frame.name + " \u2014 Dark";
            newDarkFrames.push(clone);
          }
          allDarkFrames = [...existingDarkFrames, ...newDarkFrames];
        }
        const allFrames = [...lightFrames, ...allDarkFrames];
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (const node of allFrames) {
          minX = Math.min(minX, node.x);
          minY = Math.min(minY, node.y);
          maxX = Math.max(maxX, node.x + node.width);
          maxY = Math.max(maxY, node.y + node.height);
        }
        const contentW = maxX - minX;
        const contentH = maxY - minY;
        const section = figma.createSection();
        section.name = "Section";
        section.x = minX - SECTION_PADDING;
        section.y = minY - SECTION_PADDING;
        section.resizeWithoutConstraints(
          contentW + SECTION_PADDING * 2,
          contentH + SECTION_PADDING * 2
        );
        const fillVar = await findVariable("default_system_frame");
        if (fillVar) {
          try {
            const baseFill = { type: "SOLID", color: { r: 1, g: 1, b: 1 } };
            const boundFill = figma.variables.setBoundVariableForPaint(baseFill, "color", fillVar);
            section.fills = [boundFill];
          } catch (_e) {
            figma.notify("\u26A0 Could not bind fill variable to section", { timeout: 3e3 });
          }
        } else {
          figma.notify('\u26A0 Variable "default_system_frame" not found', { timeout: 3e3 });
        }
        for (const node of allFrames) {
          const oldX = node.x;
          const oldY = node.y;
          section.appendChild(node);
          node.x = oldX - minX + SECTION_PADDING;
          node.y = oldY - minY + SECTION_PADDING;
        }
        figma.currentPage.selection = [section];
        figma.viewport.scrollAndZoomIntoView([section]);
        const darkMsg = allDarkFrames.length > 0 ? ` + ${allDarkFrames.length} dark` : "";
        sendStatus(`Wrapped ${lightFrames.length}${darkMsg}`, "success");
      }
      function findTextNodes2(node) {
        const texts = [];
        if (node.type === "TEXT") {
          texts.push(node);
        }
        if ("children" in node) {
          for (const child of node.children) {
            texts.push(...findTextNodes2(child));
          }
        }
        return texts;
      }
      function findIconTags(node) {
        const tags = [];
        if (node.name === "IconTag") {
          tags.push(node);
        }
        if ("children" in node) {
          for (const child of node.children) {
            tags.push(...findIconTags(child));
          }
        }
        return tags;
      }
      var SECTION_GAP = 400;
      async function alignSections() {
        const selection = [...figma.currentPage.selection];
        let sections = [];
        if (selection.length > 0) {
          sections = selection.filter((n) => n.type === "SECTION");
        }
        const usedSelection = sections.length > 0;
        if (sections.length === 0) {
          for (const child of figma.currentPage.children) {
            if (child.type === "SECTION") {
              sections.push(child);
            }
          }
        }
        if (sections.length === 0) {
          sendStatus("No sections found", "error");
          return;
        }
        sections.sort((a, b) => a.x - b.x);
        const baseX = usedSelection ? sections[0].x : 0;
        const baseY = usedSelection ? sections[0].y : 0;
        let nextX = baseX;
        for (let i = 0; i < sections.length; i++) {
          sections[i].x = nextX;
          sections[i].y = baseY;
          nextX += sections[i].width + SECTION_GAP;
        }
        figma.currentPage.selection = sections;
        figma.viewport.scrollAndZoomIntoView(sections);
        sendStatus(`${sections.length} sections aligned`, "success");
      }
      async function toggleDevStatus() {
        const selection = [...figma.currentPage.selection];
        let targets = [];
        if (selection.length > 0) {
          targets = selection.filter((n) => "devStatus" in n);
        } else {
          for (const child of figma.currentPage.children) {
            if ("devStatus" in child) targets.push(child);
          }
        }
        if (targets.length === 0) return;
        const allReady = targets.every(
          (n) => {
            var _a;
            return ((_a = n.devStatus) == null ? void 0 : _a.type) === "READY_FOR_DEV";
          }
        );
        for (const node of targets) {
          node.devStatus = allReady ? null : { type: "READY_FOR_DEV" };
        }
      }
      var SECTION_EXPAND_BARE = 620;
      var FRAMEISH = /* @__PURE__ */ new Set(["FRAME", "COMPONENT", "INSTANCE"]);
      function shiftRowSectionsRight(section, fromX, by) {
        for (const s of figma.currentPage.children) {
          if (s.type !== "SECTION" || s.id === section.id) continue;
          const sec = s;
          if (sec.x >= fromX && sec.y < section.y + section.height && sec.y + sec.height > section.y) {
            sec.x += by;
          }
        }
      }
      async function expandSectionGrow(direction, duplicate = true) {
        const selection = [...figma.currentPage.selection];
        if (selection.length !== 1) {
          sendStatus("Select 1 section or frame", "error");
          return;
        }
        const node = selection[0];
        if (FRAMEISH.has(node.type)) {
          const frame = node;
          const parent = frame.parent;
          if (!parent || parent.type !== "SECTION") {
            if (!parent || !("appendChild" in parent) || !("clone" in frame)) {
              sendStatus("Can't copy this", "error");
              return;
            }
            const clone = frame.clone();
            clone.y = frame.y;
            clone.x = direction === "right" ? frame.x + frame.width + H_GAP : frame.x - frame.width - H_GAP;
            parent.appendChild(clone);
            figma.currentPage.selection = [clone];
            figma.viewport.scrollAndZoomIntoView([clone]);
            return;
          }
          const section2 = parent;
          const expandBy = frame.width + H_GAP;
          const originalRight2 = section2.x + section2.width;
          const originalFrameX = frame.x;
          const originalFrameY = frame.y;
          section2.resizeWithoutConstraints(section2.width + expandBy, section2.height);
          for (const c of section2.children) {
            if (!FRAMEISH.has(c.type)) continue;
            if (direction === "right") {
              if (c.id !== frame.id && c.x > originalFrameX) c.x += expandBy;
            } else {
              if (c.x >= originalFrameX) c.x += expandBy;
            }
          }
          if (duplicate) {
            const clone = frame.clone();
            clone.x = direction === "right" ? originalFrameX + frame.width + H_GAP : originalFrameX;
            clone.y = originalFrameY;
            section2.appendChild(clone);
            figma.currentPage.selection = [clone];
          } else {
            figma.currentPage.selection = [section2];
          }
          shiftRowSectionsRight(section2, originalRight2, expandBy);
          return;
        }
        if (node.type !== "SECTION") {
          sendStatus("Select 1 section or frame", "error");
          return;
        }
        const section = node;
        const originalRight = section.x + section.width;
        section.resizeWithoutConstraints(section.width + SECTION_EXPAND_BARE, section.height);
        if (direction === "left") {
          for (const child of section.children) child.x += SECTION_EXPAND_BARE;
        }
        shiftRowSectionsRight(section, originalRight, SECTION_EXPAND_BARE);
      }
      async function replaceWithInstance() {
        const selection = [...figma.currentPage.selection];
        if (selection.length < 2) {
          sendStatus("Select objects + reference last", "error");
          return;
        }
        const source = lastAddedId && selection.find((n) => n.id === lastAddedId) || selection[selection.length - 1];
        if (!("clone" in source)) {
          sendStatus("Reference can't be cloned", "error");
          return;
        }
        const targets = selection.filter((n) => n.id !== source.id);
        let count = 0;
        for (const target of targets) {
          const parent = target.parent;
          if (!parent || !("insertChild" in parent)) continue;
          const x = target.x;
          const y = target.y;
          const w = target.width;
          const h = target.height;
          const constraints = "constraints" in target ? target.constraints : null;
          const index = parent.children.indexOf(target);
          const clone = source.clone();
          parent.insertChild(index, clone);
          clone.x = x;
          clone.y = y;
          if ("resize" in clone) {
            try {
              clone.resize(w, h);
            } catch (_e) {
            }
          }
          if (constraints && "constraints" in clone) clone.constraints = constraints;
          target.remove();
          count++;
        }
        sendStatus(`Replaced ${count}`, "success");
      }
      async function findSimilar() {
        const selection = [...figma.currentPage.selection];
        if (selection.length !== 1) {
          sendStatus("Select 1 object", "error");
          return;
        }
        const target = selection[0];
        const name = target.name;
        const w = Math.round(target.width);
        const h = Math.round(target.height);
        const candidates = figma.currentPage.findAllWithCriteria({ types: [target.type] });
        const matches = candidates.filter(
          (n) => n.name === name && Math.round(n.width) === w && Math.round(n.height) === h
        );
        if (matches.length <= 1) {
          sendStatus("No similar found", "error");
          return;
        }
        figma.currentPage.selection = matches;
        figma.viewport.scrollAndZoomIntoView(matches);
        sendStatus(`Found ${matches.length} similar`, "success");
      }
      async function fixSelection(withDark = true) {
        const selection = [...figma.currentPage.selection];
        const section = selection.find((n) => n.type === "SECTION");
        if (!section) {
          sendStatus("Select a section", "error");
          return;
        }
        const dark = withDark ? await findDarkMode() : null;
        const lightFrames = [];
        for (const child of section.children) {
          if (child.type === "SECTION") continue;
          if (child.name.endsWith(" \u2014 Dark")) continue;
          lightFrames.push(child);
        }
        if (lightFrames.length === 0) {
          sendStatus("No light frames", "error");
          return;
        }
        for (const child of [...section.children]) {
          if (child.name.endsWith(" \u2014 Dark")) {
            child.remove();
          }
        }
        const orientation = detectOrientation(lightFrames);
        if (orientation === "horizontal") {
          lightFrames.sort((a, b) => a.x - b.x);
          let nextX = SECTION_PADDING;
          for (const frame of lightFrames) {
            frame.x = nextX;
            frame.y = SECTION_PADDING;
            nextX = nextX + frame.width + H_GAP;
          }
        } else {
          lightFrames.sort((a, b) => a.y - b.y);
          let nextY = SECTION_PADDING;
          for (const frame of lightFrames) {
            frame.x = SECTION_PADDING;
            frame.y = nextY;
            nextY = nextY + frame.height + V_GAP;
          }
        }
        const clones = [];
        if (dark) {
          for (const frame of lightFrames) {
            if (!("clone" in frame)) continue;
            const clone = frame.clone();
            section.appendChild(clone);
            placeDarkCopy(clone, frame, orientation);
            clone.setExplicitVariableModeForCollection(dark.collection, dark.modeId);
            clone.name = frame.name + " \u2014 Dark";
            clones.push(clone);
          }
        }
        let maxX = 0, maxY = 0;
        for (const child of section.children) {
          if (child.type === "SECTION") continue;
          const right = child.x + child.width;
          const bottom = child.y + child.height;
          if (right > maxX) maxX = right;
          if (bottom > maxY) maxY = bottom;
        }
        section.resizeWithoutConstraints(
          maxX + SECTION_PADDING,
          maxY + SECTION_PADDING
        );
        figma.currentPage.selection = [section];
        figma.viewport.scrollAndZoomIntoView([section]);
        const darkMsg = clones.length > 0 ? ` + ${clones.length} dark` : "";
        sendStatus(`Fixed ${lightFrames.length}${darkMsg}`, "success");
      }
      async function fillArtTask(node, sizeText, size3xText) {
        const iconTags = findIconTags(node);
        if (iconTags.length < 3) return;
        const tag1Texts = findTextNodes2(iconTags[1]);
        const tag2Texts = findTextNodes2(iconTags[2]);
        const allTexts = [...tag1Texts, ...tag2Texts];
        for (const textNode of allTexts) {
          const fontName = textNode.fontName;
          if (fontName !== figma.mixed) {
            await figma.loadFontAsync(fontName);
          }
        }
        if (tag1Texts.length > 0) tag1Texts[0].characters = sizeText;
        if (tag2Texts.length > 0) tag2Texts[tag2Texts.length - 1].characters = size3xText;
      }
      async function createArtBlock() {
        const selection = [...figma.currentPage.selection];
        if (selection.length !== 2) {
          sendStatus("Select 1 object + 1 ArtTask", "error");
          return;
        }
        let artTask = null;
        let target = null;
        for (const node of selection) {
          const iconTags = findIconTags(node);
          if (iconTags.length >= 2) {
            artTask = node;
          } else {
            target = node;
          }
        }
        if (!artTask || !target) {
          sendStatus("Select 1 object + 1 ArtTask", "error");
          return;
        }
        const w = Math.round(target.width);
        const h = Math.round(target.height);
        const sizeText = `${w}x${h}px`;
        const ART_GROUPS = [
          [160, 160],
          [320, 320],
          [540, 800]
        ];
        const ceilEven = (n) => Math.ceil(n / 2) * 2;
        let group = ART_GROUPS[ART_GROUPS.length - 1];
        for (const g of ART_GROUPS) {
          if (w <= g[0] && h <= g[1]) {
            group = g;
            break;
          }
        }
        const scale = Math.min(group[0] / w, group[1] / h);
        const artW = ceilEven(w * scale);
        const artH = ceilEven(h * scale);
        const size3xText = `${artW * 3}x${artH * 3}px`;
        await fillArtTask(artTask, sizeText, size3xText);
        const artBB = artTask.absoluteBoundingBox;
        const targetBB = target.absoluteBoundingBox;
        if (artBB && targetBB) {
          const arrow = figma.createVector();
          arrow.name = "ArtTask Arrow";
          const targetCenterY = targetBB.y + targetBB.height / 2;
          const gap = 20;
          const goingDown = targetCenterY > artBB.y + artBB.height / 2;
          const startX = artBB.x + artBB.width / 2;
          const startY = goingDown ? artBB.y + artBB.height + gap : artBB.y - gap;
          const artCenterX = artBB.x + artBB.width / 2;
          const targetCenterX = targetBB.x + targetBB.width / 2;
          const endX = artCenterX < targetCenterX ? targetBB.x - gap : targetBB.x + targetBB.width + gap;
          const endY = targetCenterY;
          const allX = [startX, endX];
          const allY = [startY, endY];
          const minX = Math.min(...allX);
          const minY = Math.min(...allY);
          const maxX = Math.max(...allX);
          const maxY = Math.max(...allY);
          arrow.x = minX;
          arrow.y = minY;
          arrow.resize(Math.max(maxX - minX, 1), Math.max(maxY - minY, 1));
          const lsx = startX - minX, lsy = startY - minY;
          const lex = endX - minX, ley = endY - minY;
          const green = { r: 48 / 255, g: 203 / 255, b: 68 / 255 };
          arrow.vectorNetwork = {
            vertices: [
              { x: lsx, y: lsy, strokeCap: "NONE", cornerRadius: 0 },
              { x: lsx, y: ley, strokeCap: "NONE", cornerRadius: 16 },
              { x: lex, y: ley, strokeCap: "ARROW_EQUILATERAL", cornerRadius: 0 }
            ],
            segments: [
              { start: 0, end: 1 },
              { start: 1, end: 2 }
            ],
            regions: []
          };
          arrow.strokes = [{ type: "SOLID", color: green }];
          arrow.strokeWeight = 4;
          arrow.fills = [];
        }
        figma.currentPage.selection = [artTask];
        sendStatus(`${sizeText} \u2192 x3 \u2192 ${size3xText}`, "success");
      }
      async function frameWithBorder() {
        const selection = [...figma.currentPage.selection];
        if (selection.length === 0) {
          sendStatus("Select objects", "error");
          return;
        }
        const wrappers = [];
        for (const node of selection) {
          const parent = node.parent;
          if (!parent || !("appendChild" in parent)) continue;
          const bb = node.absoluteBoundingBox;
          if (!bb) continue;
          const originAbsX = node.absoluteTransform[0][2];
          const originAbsY = node.absoluteTransform[1][2];
          const parentAbsX = "absoluteTransform" in parent ? parent.absoluteTransform[0][2] : 0;
          const parentAbsY = "absoluteTransform" in parent ? parent.absoluteTransform[1][2] : 0;
          const wrapper = figma.createFrame();
          wrapper.name = node.name;
          wrapper.resize(bb.width + 2, bb.height + 2);
          wrapper.x = bb.x - 1 - parentAbsX;
          wrapper.y = bb.y - 1 - parentAbsY;
          wrapper.clipsContent = false;
          wrapper.fills = [];
          wrapper.strokes = [];
          const idx = parent.children.indexOf(node);
          parent.insertChild(idx, wrapper);
          wrapper.appendChild(node);
          node.x = originAbsX - (bb.x - 1);
          node.y = originAbsY - (bb.y - 1);
          wrappers.push(wrapper);
        }
        figma.currentPage.selection = wrappers;
        sendStatus(`${wrappers.length} framed`, "success");
      }
      var FRAME_FIXED_WIDTH = 540;
      async function frame540() {
        const selection = [...figma.currentPage.selection];
        if (selection.length === 0) {
          sendStatus("Select objects", "error");
          return;
        }
        const wrappers = [];
        for (const node of selection) {
          const parent = node.parent;
          if (!parent || !("appendChild" in parent)) continue;
          const nodeX = node.x;
          const nodeY = node.y;
          const childH = node.height;
          const targetH = Math.ceil(childH / 8) * 8;
          const wrapper = figma.createFrame();
          wrapper.name = node.name;
          wrapper.layoutMode = "VERTICAL";
          wrapper.paddingTop = 0;
          wrapper.paddingBottom = 0;
          wrapper.paddingLeft = 16;
          wrapper.paddingRight = 16;
          wrapper.itemSpacing = 0;
          wrapper.primaryAxisAlignItems = "CENTER";
          wrapper.counterAxisAlignItems = "CENTER";
          wrapper.clipsContent = false;
          wrapper.fills = [];
          wrapper.strokes = [];
          const idx = parent.children.indexOf(node);
          parent.insertChild(idx, wrapper);
          wrapper.appendChild(node);
          if ("layoutAlign" in node) node.layoutAlign = "STRETCH";
          if ("layoutGrow" in node) node.layoutGrow = 0;
          wrapper.counterAxisSizingMode = "FIXED";
          wrapper.primaryAxisSizingMode = "FIXED";
          wrapper.resizeWithoutConstraints(FRAME_FIXED_WIDTH, targetH);
          wrapper.x = nodeX;
          wrapper.y = nodeY;
          wrappers.push(wrapper);
        }
        figma.currentPage.selection = wrappers;
        sendStatus(`${wrappers.length} framed 540px`, "success");
      }
      async function customIgnoreAutoLayout() {
        const selection = [...figma.currentPage.selection];
        if (selection.length === 0) {
          sendStatus("Select layers", "error");
          return;
        }
        let count = 0;
        for (const node of selection) {
          const parent = node.parent;
          if (!parent || !("insertChild" in parent)) continue;
          if ("layoutPositioning" in node) node.layoutPositioning = "ABSOLUTE";
          parent.insertChild(parent.children.length, node);
          count++;
        }
        sendStatus(`${count} \u2192 top (absolute)`, "success");
      }
      async function gridLayout() {
        const GRID_GAP = 48, GROUP_GAP = 80, SECTION_PADDING2 = 100;
        const selection = [...figma.currentPage.selection];
        const sectionMode = selection.length === 1 && selection[0].type === "SECTION";
        const nodes = sectionMode ? [...selection[0].children] : selection;
        const section = sectionMode ? selection[0] : null;
        if (nodes.length < 2) {
          sendStatus("Select 2+ objects or a section", "error");
          return;
        }
        const getPos = (n) => sectionMode ? { x: n.x, y: n.y } : { x: n.absoluteBoundingBox.x, y: n.absoluteBoundingBox.y };
        const minH = Math.min(...nodes.map((n) => Math.round(n.height)));
        const rowTolerance = Math.max(20, minH * 0.4);
        nodes.sort((a, b) => {
          const pa = getPos(a), pb = getPos(b);
          if (Math.abs(pa.y - pb.y) > rowTolerance) return pa.y - pb.y;
          return pa.x - pb.x;
        });
        const groupMap = /* @__PURE__ */ new Map();
        for (const node of nodes) {
          const key = `${Math.round(node.width)}x${Math.round(node.height)}`;
          if (!groupMap.has(key)) groupMap.set(key, []);
          groupMap.get(key).push(node);
        }
        const sortedGroups = [...groupMap.values()].sort(
          (a, b) => Math.round(a[0].width) * Math.round(a[0].height) - Math.round(b[0].width) * Math.round(b[0].height)
        );
        if (sectionMode && section) {
          let currentGroupY = SECTION_PADDING2;
          for (const group of sortedGroups) {
            const nodeW = Math.round(group[0].width), nodeH = Math.round(group[0].height);
            const cols = Math.ceil(Math.sqrt(group.length));
            group.forEach((node, i) => {
              node.x = SECTION_PADDING2 + i % cols * (nodeW + GRID_GAP);
              node.y = currentGroupY + Math.floor(i / cols) * (nodeH + GRID_GAP);
            });
            const rows = Math.ceil(group.length / cols);
            currentGroupY += rows * nodeH + (rows - 1) * GRID_GAP + GROUP_GAP;
          }
          let maxX = 0, maxY = 0;
          for (const node of nodes) {
            maxX = Math.max(maxX, node.x + node.width);
            maxY = Math.max(maxY, node.y + node.height);
          }
          section.resizeWithoutConstraints(maxX + SECTION_PADDING2, maxY + SECTION_PADDING2);
        } else {
          let startX = Infinity, startY = Infinity;
          for (const node of nodes) {
            const bb = node.absoluteBoundingBox;
            if (!bb) continue;
            if (bb.x < startX) startX = bb.x;
            if (bb.y < startY) startY = bb.y;
          }
          let currentGroupY = startY;
          for (const group of sortedGroups) {
            const nodeW = Math.round(group[0].width), nodeH = Math.round(group[0].height);
            const cols = Math.ceil(Math.sqrt(group.length));
            group.forEach((node, i) => {
              const targetAbsX = startX + i % cols * (nodeW + GRID_GAP);
              const targetAbsY = currentGroupY + Math.floor(i / cols) * (nodeH + GRID_GAP);
              const bb = node.absoluteBoundingBox;
              if (!bb) return;
              node.x += targetAbsX - bb.x;
              node.y += targetAbsY - bb.y;
            });
            const rows = Math.ceil(group.length / cols);
            currentGroupY += rows * nodeH + (rows - 1) * GRID_GAP + GROUP_GAP;
          }
        }
        sendStatus(`Grid: ${nodes.length} in ${sortedGroups.length} group(s)`, "success");
      }
      async function makeComponents() {
        const selection = [...figma.currentPage.selection];
        if (selection.length === 0) {
          sendStatus("Select objects", "error");
          return;
        }
        const created = [];
        for (const node of selection) {
          const parent = node.parent;
          if (!parent || !("insertChild" in parent)) continue;
          const insertIndex = parent.children.indexOf(node);
          const component = figma.createComponent();
          component.name = node.name;
          if (node.type === "FRAME") {
            const f = node;
            const transform = f.relativeTransform;
            component.resize(f.width, f.height);
            component.opacity = f.opacity;
            component.blendMode = f.blendMode;
            component.clipsContent = f.clipsContent;
            component.fills = JSON.parse(JSON.stringify(f.fills));
            component.strokes = JSON.parse(JSON.stringify(f.strokes));
            component.strokeWeight = f.strokeWeight;
            component.strokeAlign = f.strokeAlign;
            component.effects = JSON.parse(JSON.stringify(f.effects));
            if (f.cornerRadius !== figma.mixed) {
              component.cornerRadius = f.cornerRadius;
            } else {
              component.topLeftRadius = f.topLeftRadius;
              component.topRightRadius = f.topRightRadius;
              component.bottomLeftRadius = f.bottomLeftRadius;
              component.bottomRightRadius = f.bottomRightRadius;
            }
            if (f.layoutMode !== "NONE") {
              component.layoutMode = f.layoutMode;
              component.primaryAxisSizingMode = f.primaryAxisSizingMode;
              component.counterAxisSizingMode = f.counterAxisSizingMode;
              component.primaryAxisAlignItems = f.primaryAxisAlignItems;
              component.counterAxisAlignItems = f.counterAxisAlignItems;
              component.paddingLeft = f.paddingLeft;
              component.paddingRight = f.paddingRight;
              component.paddingTop = f.paddingTop;
              component.paddingBottom = f.paddingBottom;
              component.itemSpacing = f.itemSpacing;
            }
            parent.insertChild(insertIndex, component);
            component.relativeTransform = transform;
            for (const child of [...f.children]) {
              component.appendChild(child);
              if ("constraints" in child) child.constraints = { horizontal: "SCALE", vertical: "SCALE" };
            }
            f.remove();
          } else {
            const bb = node.absoluteBoundingBox;
            if (!bb) continue;
            const parentAbsX = parent.type === "PAGE" ? 0 : parent.absoluteTransform[0][2];
            const parentAbsY = parent.type === "PAGE" ? 0 : parent.absoluteTransform[1][2];
            component.fills = [];
            component.clipsContent = false;
            component.resize(Math.round(bb.width), Math.round(bb.height));
            parent.insertChild(insertIndex, component);
            component.x = bb.x - parentAbsX;
            component.y = bb.y - parentAbsY;
            component.appendChild(node);
            const nodeBBAfter = node.absoluteBoundingBox;
            if (nodeBBAfter) {
              node.x -= nodeBBAfter.x - component.absoluteTransform[0][2];
              node.y -= nodeBBAfter.y - component.absoluteTransform[1][2];
            }
            if ("constraints" in node) node.constraints = { horizontal: "SCALE", vertical: "SCALE" };
          }
          created.push(component);
        }
        figma.currentPage.selection = created;
        sendStatus(`${created.length} component(s) created`, "success");
      }
      async function scaleSelection267() {
        const GAP = 80, SECTION_PADDING2 = 100, SCALE = 2.67;
        const selection = [...figma.currentPage.selection];
        if (selection.length === 0) {
          sendStatus("Select objects", "error");
          return;
        }
        const roundEven = (v) => Math.round(v / 2) * 2;
        for (const node of selection) {
          if (!("rescale" in node)) continue;
          node.rescale(SCALE);
          if ("resize" in node) node.resize(roundEven(node.width), roundEven(node.height));
        }
        const section = figma.createSection();
        section.name = "Slice / 2.67";
        figma.currentPage.appendChild(section);
        let currentY = SECTION_PADDING2, maxWidth = 0;
        for (const node of [...selection]) {
          section.appendChild(node);
          node.x = SECTION_PADDING2;
          node.y = currentY;
          currentY += node.height + GAP;
          maxWidth = Math.max(maxWidth, node.width);
        }
        section.resizeWithoutConstraints(maxWidth + SECTION_PADDING2 * 2, currentY - GAP + SECTION_PADDING2);
        figma.viewport.scrollAndZoomIntoView([section]);
        sendStatus("Slice \xD72.67 done", "success");
      }
      async function loadNodeFonts(t) {
        try {
          const len = Math.max(t.characters.length, 1);
          for (const f of t.getRangeAllFontNames(0, len)) {
            try {
              await figma.loadFontAsync(f);
            } catch (_e) {
            }
          }
        } catch (_e) {
          try {
            const fn = t.fontName;
            if (fn !== figma.mixed) await figma.loadFontAsync(fn);
          } catch (_e2) {
          }
        }
      }
      async function copyOverridesTree(src, dst, depth = 0) {
        if (!src || !dst || depth > 60) return;
        if (src.type === "TEXT" && dst.type === "TEXT") {
          if (src.characters !== dst.characters) {
            await loadNodeFonts(dst);
            try {
              dst.characters = src.characters;
            } catch (_e) {
            }
          }
        }
        try {
          if ("fills" in src && "fills" in dst && src.fills !== figma.mixed && dst.fills !== figma.mixed) {
            const a = JSON.stringify(src.fills);
            if (a !== JSON.stringify(dst.fills)) dst.fills = JSON.parse(a);
          }
        } catch (_e) {
        }
        try {
          if ("strokes" in src && "strokes" in dst) {
            const a = JSON.stringify(src.strokes);
            if (a !== JSON.stringify(dst.strokes)) dst.strokes = JSON.parse(a);
          }
        } catch (_e) {
        }
        try {
          if (typeof src.visible === "boolean" && dst.visible !== src.visible) dst.visible = src.visible;
        } catch (_e) {
        }
        if (src.type === "INSTANCE" && dst.type === "INSTANCE") {
          try {
            const sm = src.mainComponent;
            const dm = dst.mainComponent;
            if (sm && dm && sm.id !== dm.id) dst.swapComponent(sm);
          } catch (_e) {
          }
        }
        if ("children" in src && "children" in dst) {
          const sc = src.children, dc = dst.children;
          const n = Math.min(sc.length, dc.length);
          for (let k = 0; k < n; k++) await copyOverridesTree(sc[k], dc[k], depth + 1);
        }
      }
      async function buildMasterFrom(src) {
        const comp = figma.createComponent();
        comp.name = src.name.replace(/frame/gi, "component");
        if (src.type === "FRAME") {
          const f = src;
          comp.resizeWithoutConstraints(f.width, f.height);
          try {
            comp.opacity = f.opacity;
          } catch (_e) {
          }
          try {
            comp.blendMode = f.blendMode;
          } catch (_e) {
          }
          try {
            comp.clipsContent = f.clipsContent;
          } catch (_e) {
          }
          try {
            comp.fills = JSON.parse(JSON.stringify(f.fills));
          } catch (_e) {
          }
          try {
            comp.strokes = JSON.parse(JSON.stringify(f.strokes));
          } catch (_e) {
          }
          try {
            comp.strokeWeight = f.strokeWeight;
          } catch (_e) {
          }
          try {
            comp.strokeAlign = f.strokeAlign;
          } catch (_e) {
          }
          try {
            comp.effects = JSON.parse(JSON.stringify(f.effects));
          } catch (_e) {
          }
          try {
            if (f.cornerRadius !== figma.mixed) comp.cornerRadius = f.cornerRadius;
            else {
              comp.topLeftRadius = f.topLeftRadius;
              comp.topRightRadius = f.topRightRadius;
              comp.bottomLeftRadius = f.bottomLeftRadius;
              comp.bottomRightRadius = f.bottomRightRadius;
            }
          } catch (_e) {
          }
          if (f.layoutMode !== "NONE") {
            try {
              comp.layoutMode = f.layoutMode;
              comp.primaryAxisSizingMode = f.primaryAxisSizingMode;
              comp.counterAxisSizingMode = f.counterAxisSizingMode;
              comp.primaryAxisAlignItems = f.primaryAxisAlignItems;
              comp.counterAxisAlignItems = f.counterAxisAlignItems;
              comp.paddingLeft = f.paddingLeft;
              comp.paddingRight = f.paddingRight;
              comp.paddingTop = f.paddingTop;
              comp.paddingBottom = f.paddingBottom;
              comp.itemSpacing = f.itemSpacing;
            } catch (_e) {
            }
          }
          const clone2 = f.clone();
          for (const child of [...clone2.children]) comp.appendChild(child);
          clone2.remove();
          return { comp, wrapped: false };
        }
        if (!("clone" in src)) {
          comp.remove();
          return null;
        }
        const clone = src.clone();
        comp.fills = [];
        try {
          comp.clipsContent = false;
        } catch (_e) {
        }
        comp.resizeWithoutConstraints(Math.max(Math.round(src.width), 1), Math.max(Math.round(src.height), 1));
        comp.appendChild(clone);
        clone.x = 0;
        clone.y = 0;
        return { comp, wrapped: true };
      }
      async function createComponentFromObjects() {
        const selection = [...figma.currentPage.selection];
        const nodes = selection.filter((n) => n.type !== "SECTION" && "clone" in n);
        if (nodes.length === 0) {
          sendStatus("Select objects", "error");
          return;
        }
        const base = nodes[0];
        const baseBB = base.absoluteBoundingBox;
        const built = await buildMasterFrom(base);
        if (!built) {
          sendStatus("Can't create component", "error");
          return;
        }
        const { comp, wrapped } = built;
        figma.currentPage.appendChild(comp);
        if (baseBB) {
          comp.x = baseBB.x - comp.width - H_GAP;
          comp.y = baseBB.y;
        }
        const instances = [];
        for (const node of nodes) {
          const parent = node.parent;
          if (!parent || !("insertChild" in parent)) continue;
          const idx = parent.children.indexOf(node);
          const inst = comp.createInstance();
          parent.insertChild(idx, inst);
          inst.x = node.x;
          inst.y = node.y;
          try {
            inst.resize(Math.max(node.width, 0.01), Math.max(node.height, 0.01));
          } catch (_e) {
          }
          if ("rotation" in node) {
            try {
              inst.rotation = node.rotation;
            } catch (_e) {
            }
          }
          const dst = wrapped && inst.children.length ? inst.children[0] : inst;
          await copyOverridesTree(node, dst);
          node.remove();
          instances.push(inst);
        }
        if (instances.length) figma.currentPage.selection = instances;
        sendStatus(`Component + ${instances.length} instance(s)`, "success");
      }
      async function pickTarget() {
        const sel = figma.currentPage.selection;
        if (sel.length !== 1) {
          sendStatus("Select 1 component or instance", "error");
          return;
        }
        const node = sel[0];
        let comp = null;
        if (node.type === "COMPONENT" || node.type === "COMPONENT_SET") comp = node;
        else if (node.type === "INSTANCE") comp = node.mainComponent;
        if (!comp) {
          sendStatus("Pick a component or instance", "error");
          return;
        }
        await figma.clientStorage.setAsync("masterTarget", {
          id: comp.id,
          key: comp.key || null,
          name: comp.name
        });
        sendStatus(`\u{1F3AF} Target: ${comp.name}`, "success");
      }
      async function resolveTarget() {
        const t = await figma.clientStorage.getAsync("masterTarget");
        if (!t) return null;
        let node = null;
        try {
          node = await figma.getNodeByIdAsync(t.id);
        } catch (_e) {
        }
        if ((!node || node.removed) && t.key) {
          try {
            node = await figma.importComponentByKeyAsync(t.key);
          } catch (_e) {
          }
        }
        if (!node) return null;
        if (node.type === "COMPONENT") return node;
        if (node.type === "INSTANCE") return node.mainComponent;
        if (node.type === "COMPONENT_SET") {
          const set = node;
          if (set.defaultVariant) return set.defaultVariant;
          const first = set.children.find((c) => c.type === "COMPONENT");
          return first || null;
        }
        return null;
      }
      async function attachToTarget() {
        const target = await resolveTarget();
        if (!target) {
          sendStatus("Pick a target first", "error");
          return;
        }
        const sel = [...figma.currentPage.selection];
        if (sel.length === 0) {
          sendStatus("Select objects to attach", "error");
          return;
        }
        const result = [];
        let count = 0;
        for (const node of sel) {
          if (node.type === "COMPONENT" || node.type === "COMPONENT_SET" || node.type === "SECTION") continue;
          if (node.type === "INSTANCE") {
            try {
              node.swapComponent(target);
              result.push(node);
              count++;
            } catch (_e) {
            }
            continue;
          }
          const parent = node.parent;
          if (!parent || !("insertChild" in parent)) continue;
          const idx = parent.children.indexOf(node);
          let inst;
          try {
            inst = target.createInstance();
          } catch (_e) {
            continue;
          }
          parent.insertChild(idx, inst);
          inst.x = node.x;
          inst.y = node.y;
          try {
            inst.resize(Math.max(node.width, 0.01), Math.max(node.height, 0.01));
          } catch (_e) {
          }
          if ("rotation" in node) {
            try {
              inst.rotation = node.rotation;
            } catch (_e) {
            }
          }
          await copyOverridesTree(node, inst);
          node.remove();
          result.push(inst);
          count++;
        }
        if (count > 0) figma.currentPage.selection = result;
        sendStatus(count > 0 ? `Attached ${count} \u2192 ${target.name}` : "Nothing to attach", count > 0 ? "success" : "error");
      }
      async function bulkSwapToTarget() {
        const target = await resolveTarget();
        if (!target) {
          sendStatus("Pick a target first", "error");
          return;
        }
        const sel = figma.currentPage.selection;
        if (sel.length !== 1) {
          sendStatus("Select 1 source component/instance", "error");
          return;
        }
        const s = sel[0];
        let source = null;
        if (s.type === "COMPONENT" || s.type === "COMPONENT_SET") source = s;
        else if (s.type === "INSTANCE") source = s.mainComponent;
        if (!source) {
          sendStatus("Select a component or instance", "error");
          return;
        }
        const sourceIds = /* @__PURE__ */ new Set();
        if (source.type === "COMPONENT_SET") {
          for (const c of source.children) if (c.type === "COMPONENT") sourceIds.add(c.id);
        } else sourceIds.add(source.id);
        if (sourceIds.has(target.id)) {
          sendStatus("Source = target", "error");
          return;
        }
        const all = figma.root.findAllWithCriteria({ types: ["INSTANCE"] });
        let count = 0;
        for (const inst of all) {
          let mc = null;
          try {
            mc = inst.mainComponent;
          } catch (_e) {
          }
          if (mc && sourceIds.has(mc.id)) {
            try {
              inst.swapComponent(target);
              count++;
            } catch (_e) {
            }
          }
        }
        sendStatus(`Swapped ${count} instance(s) \u2192 ${target.name}`, count > 0 ? "success" : "error");
      }
      var FILL_DATA = {
        ruFirst: ["\u0410\u043D\u043D\u0430", "\u0418\u0432\u0430\u043D", "\u041C\u0430\u0440\u0438\u044F", "\u0410\u043B\u0435\u043A\u0441\u0435\u0439", "\u041E\u043B\u044C\u0433\u0430", "\u0414\u043C\u0438\u0442\u0440\u0438\u0439", "\u0415\u043A\u0430\u0442\u0435\u0440\u0438\u043D\u0430", "\u0421\u0435\u0440\u0433\u0435\u0439", "\u041D\u0430\u0442\u0430\u043B\u044C\u044F", "\u041F\u0430\u0432\u0435\u043B", "\u042E\u043B\u0438\u044F", "\u0410\u0440\u0442\u0451\u043C"],
        // Surnames by gender, in the same order as ruFirst (even index = female).
        ruLastF: ["\u0418\u0432\u0430\u043D\u043E\u0432\u0430", "\u041A\u0443\u0437\u043D\u0435\u0446\u043E\u0432\u0430", "\u0421\u043E\u043A\u043E\u043B\u043E\u0432\u0430", "\u041D\u043E\u0432\u0438\u043A\u043E\u0432\u0430", "\u0412\u043E\u043B\u043A\u043E\u0432\u0430", "\u041C\u043E\u0440\u043E\u0437\u043E\u0432\u0430"],
        ruLastM: ["\u0421\u043C\u0438\u0440\u043D\u043E\u0432", "\u041F\u043E\u043F\u043E\u0432", "\u041B\u0435\u0431\u0435\u0434\u0435\u0432", "\u041C\u043E\u0440\u043E\u0437\u043E\u0432", "\u0424\u0451\u0434\u043E\u0440\u043E\u0432", "\u041A\u043E\u0437\u043B\u043E\u0432"],
        enFirst: ["Emma", "Liam", "Olivia", "Noah", "Ava", "Lucas", "Mia", "Ethan", "Sofia", "Leo", "Chloe", "Jack"],
        enLast: ["Smith", "Johnson", "Brown", "Taylor", "Wilson", "Clark", "Lewis", "Walker", "Hall", "Young"],
        ruMonths: ["\u044F\u043D\u0432\u0430\u0440\u044F", "\u0444\u0435\u0432\u0440\u0430\u043B\u044F", "\u043C\u0430\u0440\u0442\u0430", "\u0430\u043F\u0440\u0435\u043B\u044F", "\u043C\u0430\u044F", "\u0438\u044E\u043D\u044F", "\u0438\u044E\u043B\u044F", "\u0430\u0432\u0433\u0443\u0441\u0442\u0430", "\u0441\u0435\u043D\u0442\u044F\u0431\u0440\u044F", "\u043E\u043A\u0442\u044F\u0431\u0440\u044F", "\u043D\u043E\u044F\u0431\u0440\u044F", "\u0434\u0435\u043A\u0430\u0431\u0440\u044F"],
        enMonths: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        ruText: "\u0411\u044B\u0441\u0442\u0440\u044B\u0439 \u0441\u043F\u043E\u0441\u043E\u0431 \u043F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C \u043C\u0430\u043A\u0435\u0442 \u043D\u0430 \u0436\u0438\u0432\u043E\u043C \u0442\u0435\u043A\u0441\u0442\u0435 \u0431\u0435\u0437 \u043B\u0438\u0448\u043D\u0438\u0445 \u043F\u0440\u0430\u0432\u043E\u043A \u0438 \u0434\u043E\u043B\u0433\u0438\u0445 \u0441\u043E\u0433\u043B\u0430\u0441\u043E\u0432\u0430\u043D\u0438\u0439",
        enText: "A quick way to check the layout with real-looking copy before the final texts arrive",
        translit: { "\u0410\u043D\u043D\u0430": "anna", "\u0418\u0432\u0430\u043D": "ivan", "\u041C\u0430\u0440\u0438\u044F": "maria", "\u0410\u043B\u0435\u043A\u0441\u0435\u0439": "alexey", "\u041E\u043B\u044C\u0433\u0430": "olga", "\u0414\u043C\u0438\u0442\u0440\u0438\u0439": "dmitry", "\u0415\u043A\u0430\u0442\u0435\u0440\u0438\u043D\u0430": "ekaterina", "\u0421\u0435\u0440\u0433\u0435\u0439": "sergey", "\u041D\u0430\u0442\u0430\u043B\u044C\u044F": "natalia", "\u041F\u0430\u0432\u0435\u043B": "pavel", "\u042E\u043B\u0438\u044F": "julia", "\u0410\u0440\u0442\u0451\u043C": "artem" }
      };
      function fillValue(kind, original, i) {
        const ru = /[А-Яа-яЁё]/.test(original);
        const pick = (a, k) => a[k % a.length];
        const rnd = (n) => Math.floor(Math.random() * n);
        const group = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ru ? "\xA0" : ",");
        switch (kind) {
          case "names": {
            const k = i * 7 + rnd(5);
            if (!ru) return pick(FILL_DATA.enFirst, k) + " " + pick(FILL_DATA.enLast, k + 3);
            const idx = k % FILL_DATA.ruFirst.length;
            return FILL_DATA.ruFirst[idx] + " " + pick(idx % 2 === 0 ? FILL_DATA.ruLastF : FILL_DATA.ruLastM, k + 3);
          }
          case "numbers": {
            const digits = (original.match(/\d/g) || []).length;
            const max = digits ? Math.pow(10, Math.min(digits, 7)) : 1e4;
            return group(rnd(max));
          }
          case "prices": {
            const v = (rnd(4990) + 10) * (rnd(2) ? 1 : 10);
            return ru ? group(v) + "\xA0\u20BD" : "$" + group(v) + (rnd(2) ? ".99" : "");
          }
          case "dates": {
            const d = new Date(Date.now() + (rnd(60) - 30) * 864e5);
            return ru ? d.getDate() + " " + FILL_DATA.ruMonths[d.getMonth()] + " " + d.getFullYear() : FILL_DATA.enMonths[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear();
          }
          case "emails": {
            const k = i * 5 + rnd(7);
            const first = ru ? FILL_DATA.translit[pick(FILL_DATA.ruFirst, k)] : pick(FILL_DATA.enFirst, k).toLowerCase();
            return first + "." + (rnd(90) + 10) + "@example.com";
          }
          default: {
            const base = ru ? FILL_DATA.ruText : FILL_DATA.enText;
            const want = Math.max(3, original.length);
            let out = "";
            while (out.length < want) out += (out ? " " : "") + base;
            out = out.slice(0, want).replace(/\s+\S*$/, "");
            return out ? out.charAt(0).toUpperCase() + out.slice(1) : base.split(" ")[0];
          }
        }
      }
      async function fillTexts(kind) {
        const nodes = findTranslatableTextNodes(figma.currentPage.selection);
        if (!nodes.length) {
          sendStatus("No visible, unlocked text layers", "error");
          return;
        }
        let done = 0, failed = 0;
        for (let i = 0; i < nodes.length; i++) {
          try {
            await replaceTextKeepingStyles(nodes[i], fillValue(kind, nodes[i].characters, i));
            done++;
          } catch (_e) {
            failed++;
          }
        }
        sendStatus(`Filled ${done} text layer(s)` + (failed ? ` \xB7 ${failed} failed (missing font?)` : ""), failed && !done ? "error" : "success");
      }
      async function dsDetached() {
        const sel = figma.currentPage.selection;
        const roots = sel.length ? sel : figma.currentPage.children;
        const found = [];
        for (const r of roots) {
          if (r.type === "FRAME" && r.detachedInfo) found.push(r);
          if ("findAllWithCriteria" in r) {
            for (const f of r.findAllWithCriteria({ types: ["FRAME"] })) if (f.detachedInfo) found.push(f);
          }
        }
        if (!found.length) {
          sendStatus(sel.length ? "No detached instances in the selection" : "No detached instances on this page", "success");
          return;
        }
        const lib = found.filter((f) => f.detachedInfo && f.detachedInfo.type === "library").length;
        figma.currentPage.selection = found.slice(0, 500);
        figma.viewport.scrollAndZoomIntoView(found.slice(0, 500));
        sendStatus(`${found.length} detached instance(s) selected \u2014 ${found.length - lib} from local components, ${lib} from libraries`, "success");
      }
      var dsUnusedArmed = null;
      async function dsUnused() {
        const now = Date.now();
        if (dsUnusedArmed && now <= dsUnusedArmed.until) {
          let removed = 0;
          for (const id of dsUnusedArmed.styleIds) {
            const st = await figma.getStyleByIdAsync(id);
            if (st && !st.remote) {
              try {
                st.remove();
                removed++;
              } catch (_e) {
              }
            }
          }
          dsUnusedArmed = null;
          sendStatus(`Deleted ${removed} unused local style(s) \u2014 Cmd+Z brings them back`, "success");
          return;
        }
        sendStatus("Looking for unused components and styles\u2026", "");
        const unusedComps = [];
        const all = figma.root.findAllWithCriteria({ types: ["COMPONENT", "COMPONENT_SET"] });
        for (const node of all) {
          if (node.type === "COMPONENT" && node.parent && node.parent.type === "COMPONENT_SET") continue;
          const variants = node.type === "COMPONENT_SET" ? node.children : [node];
          let used = false;
          for (const v of variants) {
            if ((await v.getInstancesAsync()).length) {
              used = true;
              break;
            }
          }
          if (!used) unusedComps.push(node);
        }
        const styles = [
          ...await figma.getLocalPaintStylesAsync(),
          ...await figma.getLocalTextStylesAsync(),
          ...await figma.getLocalEffectStylesAsync(),
          ...await figma.getLocalGridStylesAsync()
        ];
        const unusedStyles = [];
        for (const st of styles) {
          if (!(await st.getStyleConsumersAsync()).length) unusedStyles.push(st);
        }
        const here = unusedComps.filter((n) => {
          let p = n.parent;
          while (p && p.type !== "PAGE") p = p.parent;
          return p && p.id === figma.currentPage.id;
        });
        if (here.length) {
          figma.currentPage.selection = here;
          figma.viewport.scrollAndZoomIntoView(here);
        }
        if (!unusedComps.length && !unusedStyles.length) {
          sendStatus("No unused local components or styles", "success");
          return;
        }
        if (unusedStyles.length) dsUnusedArmed = { until: now + 1e4, styleIds: unusedStyles.map((st) => st.id) };
        sendStatus(`Unused: ${unusedComps.length} component(s) (${here.length} on this page, selected), ${unusedStyles.length} style(s).` + (unusedStyles.length ? " Press Unused again within 10 s to delete the styles; components are kept." : ""), unusedStyles.length ? "error" : "success");
      }
      function hexToRgb(hex) {
        let h = (hex || "#000000").replace("#", "").trim();
        if (h.length === 3) h = h.split("").map((c) => c + c).join("");
        const n = parseInt(h, 16);
        if (isNaN(n) || h.length < 6) return { r: 0, g: 0, b: 0 };
        return { r: (n >> 16 & 255) / 255, g: (n >> 8 & 255) / 255, b: (n & 255) / 255 };
      }
      function clamp01(v) {
        return Math.max(0, Math.min(1, typeof v === "number" && !isNaN(v) ? v : 0));
      }
      function fillTemplate(s, node, i, origName) {
        return String(s == null ? "" : s).replace(/\{w\}/g, String(Math.round(node.width))).replace(/\{h\}/g, String(Math.round(node.height))).replace(/\{x\}/g, String(Math.round(node.x))).replace(/\{y\}/g, String(Math.round(node.y))).replace(/\{i\}/g, String(i)).replace(/\{id\}/g, node.id).replace(/\{name\}/g, origName);
      }
      function fillParams(v, node, i, origName, depth = 0) {
        if (depth > 6) return v;
        if (typeof v === "string") {
          const whole = v.match(/^\{(w|h|x|y|i)\}$/);
          if (whole) return Number(fillTemplate(v, node, i, origName));
          return fillTemplate(v, node, i, origName);
        }
        if (Array.isArray(v)) return v.map((x) => fillParams(x, node, i, origName, depth + 1));
        if (v && typeof v === "object") {
          const out = {};
          for (const k of Object.keys(v)) out[k] = fillParams(v[k], node, i, origName, depth + 1);
          return out;
        }
        return v;
      }
      async function applyScriptOp(node, op, i, origName) {
        switch (op && op.op) {
          case "move":
            if ("x" in node) {
              node.x += Number(op.dx) || 0;
              node.y += Number(op.dy) || 0;
            }
            break;
          case "pos":
            if (op.x != null) node.x = Number(op.x);
            if (op.y != null) node.y = Number(op.y);
            break;
          case "resize":
            if ("resize" in node) node.resize(op.w != null ? Number(op.w) : node.width, op.h != null ? Number(op.h) : node.height);
            break;
          case "opacity":
            if ("opacity" in node) node.opacity = clamp01(Number(op.value));
            break;
          case "rotate":
            if ("rotation" in node) node.rotation = Number(op.deg) || 0;
            break;
          case "corner":
            if ("cornerRadius" in node) node.cornerRadius = Number(op.value) || 0;
            break;
          case "visible":
            node.visible = !!op.value;
            break;
          case "lock":
            node.locked = !!op.value;
            break;
          case "fill":
            if ("fills" in node) node.fills = [{ type: "SOLID", color: hexToRgb(op.color), opacity: op.opacity != null ? clamp01(Number(op.opacity)) : 1 }];
            break;
          case "stroke":
            if ("strokes" in node) {
              node.strokes = [{ type: "SOLID", color: hexToRgb(op.color) }];
              if (op.weight != null && "strokeWeight" in node) node.strokeWeight = Number(op.weight);
            }
            break;
          case "rename":
            node.name = fillTemplate(op.name, node, i, origName);
            break;
          case "text":
            if (node.type === "TEXT") {
              const f = node.fontName;
              if (f !== figma.mixed) {
                await figma.loadFontAsync(f);
                node.characters = fillTemplate(op.value, node, i, origName);
              }
            }
            break;
          // Any MCP command, on this node: recipes reuse the 43 commands instead of new code.
          case "cmd":
            await executeMcpCommand(String(op.command || ""), fillParams(op.params || {}, node, i, origName));
            break;
          default:
            throw new Error(`Unknown op "${op && op.op}"`);
        }
      }
      var RECIPE_MAX_NODES = 5e3;
      function recipeMatches(node, where) {
        if (!where || typeof where !== "object") return true;
        if (where.type) {
          const types = (Array.isArray(where.type) ? where.type : [where.type]).map((t) => String(t).toUpperCase());
          if (!types.includes(node.type)) return false;
        }
        if (where.name && !node.name.toLowerCase().includes(String(where.name).toLowerCase())) return false;
        return true;
      }
      function recipeTargets(script) {
        const sel = [...figma.currentPage.selection];
        let nodes = [];
        if (script.target === "children") {
          for (const n of sel) if ("children" in n) nodes.push(...n.children);
        } else if (script.target === "descendants") {
          for (const n of sel) if ("findAll" in n) nodes.push(...n.findAll(() => true));
        } else nodes = sel;
        return nodes.filter((n) => recipeMatches(n, script.where)).slice(0, RECIPE_MAX_NODES);
      }
      async function runRecipe(script) {
        const ops = script && Array.isArray(script.ops) ? script.ops : null;
        if (!ops || ops.length === 0) throw new Error("The recipe has no ops");
        if (figma.currentPage.selection.length === 0) throw new Error("Select objects first");
        const nodes = recipeTargets(script);
        if (nodes.length === 0) throw new Error("Nothing in the selection matches the recipe's target and filter");
        let i = 0, failed = 0;
        const errors = [];
        for (const node of nodes) {
          i++;
          const origName = node.name;
          for (const op of ops) {
            try {
              await applyScriptOp(node, op, i, origName);
            } catch (e) {
              failed++;
              if (errors.length < 5) errors.push(`${op && op.op === "cmd" ? op.command : op && op.op} on ${origName}: ${e instanceof Error ? e.message : String(e)}`);
            }
          }
        }
        return { nodes: nodes.length, ops: ops.length, failed, errors };
      }
      async function runScript(script) {
        try {
          const r = await runRecipe(script);
          if (r.failed) sendStatus(`Ran on ${r.nodes} \xB7 ${r.failed} step(s) failed: ${r.errors[0]}`, "error");
          else sendStatus(`Ran ${r.ops} op(s) on ${r.nodes}`, "success");
        } catch (e) {
          sendStatus(e instanceof Error ? e.message : String(e), "error");
        }
      }
      async function runCustomFn(fn, script) {
        if (fn === "__script") await runScript(script);
      }
      figma.showUI(__html__, { width: 250, height: 62, themeColors: true });
      var uiPos = "center";
      var lastW = 250;
      var lastH = 62;
      function repositionUI(pos) {
        const b = figma.viewport.bounds;
        const z = figma.viewport.zoom || 1;
        const wc = lastW / z;
        const hc = lastH / z;
        const m = 16 / z;
        let x, y;
        switch (pos) {
          case "tl":
            x = b.x + m;
            y = b.y + m;
            break;
          case "tr":
            x = b.x + b.width - wc - m;
            y = b.y + m;
            break;
          case "bl":
            x = b.x + m;
            y = b.y + b.height - hc - m * 3.5;
            break;
          case "br":
            x = b.x + b.width - wc - m;
            y = b.y + b.height - hc - m * 3.5;
            break;
          default:
            x = b.x + (b.width - wc) / 2;
            y = b.y + (b.height - hc) / 2;
            break;
        }
        try {
          figma.ui.reposition(x, y);
        } catch (_e) {
        }
      }
      (async () => {
        uiPos = await figma.clientStorage.getAsync("uiPos") || "center";
        figma.ui.postMessage({ type: "pos", pos: uiPos });
        repositionUI(uiPos);
      })();
      function hasTextNode(nodes) {
        for (const node of nodes) {
          if (node.type === "TEXT") return true;
          if ("findOne" in node && node.findOne((n) => n.type === "TEXT")) return true;
        }
        return false;
      }
      function findTranslatableTextNodes(nodes, out = []) {
        for (const node of nodes) {
          if (!node.visible || node.locked) continue;
          if (node.type === "TEXT") out.push(node);
          else if ("children" in node) findTranslatableTextNodes(node.children, out);
        }
        return out;
      }
      async function replaceTextKeepingStyles(node, text) {
        const oldLen = node.characters.length;
        const segs = oldLen ? node.getStyledTextSegments(["fontName", "fontSize", "fills"]) : [];
        const fonts = /* @__PURE__ */ new Map();
        for (const sg of segs) fonts.set(sg.fontName.family + "\0" + sg.fontName.style, sg.fontName);
        if (node.fontName !== figma.mixed) fonts.set("base", node.fontName);
        await Promise.all([...fonts.values()].map((f) => figma.loadFontAsync(f)));
        node.characters = text;
        const newLen = text.length;
        if (segs.length < 2 || !newLen) return;
        for (let i = 0; i < segs.length; i++) {
          const sg = segs[i];
          const start = Math.round(sg.start / oldLen * newLen);
          const end = i === segs.length - 1 ? newLen : Math.round(sg.end / oldLen * newLen);
          if (end <= start) continue;
          try {
            node.setRangeFontName(start, end, sg.fontName);
            node.setRangeFontSize(start, end, sg.fontSize);
            node.setRangeFills(start, end, sg.fills);
          } catch (_e) {
          }
        }
      }
      function sendSelectionInfo() {
        const sel = figma.currentPage.selection;
        const count = sel.length;
        const hasSection = sel.some((n) => n.type === "SECTION");
        const hasFrames = sel.some((n) => n.type === "FRAME" || n.type === "COMPONENT" || n.type === "INSTANCE");
        const allDark = count > 0 && sel.every((n) => n.name.endsWith(" \u2014 Dark"));
        const hasAny = count > 0;
        const textCount = hasTextNode(sel) ? 1 : 0;
        figma.ui.postMessage({
          type: "selection-info",
          count,
          hasSection,
          hasFrames,
          allDark,
          hasAny,
          textCount
        });
      }
      var lastAddedId = null;
      var prevSelIds = /* @__PURE__ */ new Set();
      function trackLastAdded() {
        const ids = figma.currentPage.selection.map((n) => n.id);
        for (const id of ids) {
          if (!prevSelIds.has(id)) lastAddedId = id;
        }
        prevSelIds = new Set(ids);
      }
      var contextWatch = false;
      function ancestorsPath(n) {
        const names = [];
        let cur = n.parent;
        while (cur && cur.type !== "PAGE" && cur.type !== "DOCUMENT") {
          names.unshift(cur.name);
          cur = cur.parent;
        }
        if (names.length > 4) names.splice(1, names.length - 3, "\u2026");
        return names.join(" \u203A ");
      }
      function figmaContext() {
        const page = figma.currentPage;
        const sel = page.selection;
        const selection = sel.slice(0, 30).map((n) => ({
          id: n.id,
          name: n.name,
          type: n.type,
          width: Math.round(n.width),
          height: Math.round(n.height),
          path: ancestorsPath(n)
        }));
        const b = figma.viewport.bounds;
        const hits = (x, y, w, h) => x < b.x + b.width && x + w > b.x && y < b.y + b.height && y + h > b.y;
        const inView = [];
        for (const top of page.children) {
          if (inView.length >= 20) break;
          if (!top.visible || !hits(top.x, top.y, top.width, top.height)) continue;
          if (top.type === "SECTION") {
            for (const c of top.children) {
              if (inView.length >= 20) break;
              if (c.visible && hits(top.x + c.x, top.y + c.y, c.width, c.height)) inView.push({ id: c.id, name: c.name, type: c.type, path: top.name });
            }
          } else inView.push({ id: top.id, name: top.name, type: top.type, path: "" });
        }
        return {
          fileName: figma.root.name,
          page: { id: page.id, name: page.name },
          selectionCount: sel.length,
          selection,
          inView,
          zoom: Math.round((figma.viewport.zoom || 1) * 100) / 100
        };
      }
      function sendFigmaContext() {
        figma.ui.postMessage({ type: "figma-context", context: figmaContext() });
      }
      figma.on("selectionchange", () => {
        trackLastAdded();
        sendSelectionInfo();
        if (contextWatch) sendFigmaContext();
      });
      figma.on("currentpagechange", () => {
        if (contextWatch) sendFigmaContext();
      });
      trackLastAdded();
      sendSelectionInfo();
      var AUDIT_TITLES = {
        R01: "\u0412\u044B\u0431\u0440\u0430\u043D\u043E \u043F\u043E\u043B\u043E\u0442\u043D\u043E, \u0430 \u043D\u0435 \u044D\u043A\u0440\u0430\u043D",
        R02: "\u0418\u043C\u044F \u0443\u0437\u043B\u0430 \u043D\u0435 \u043F\u043E \u0444\u043E\u0440\u043C\u0430\u0442\u0443",
        R03: "\u0421\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435 \u043E\u043F\u0438\u0441\u0430\u043D\u043E \u043E\u0434\u043D\u0438\u043C \u0441\u043B\u043E\u0432\u043E\u043C",
        R04: "\u0412 \u0438\u043C\u0435\u043D\u0438 \u043D\u0435\u0442 \u0442\u0435\u043C\u044B",
        R05: "\u0428\u0438\u0440\u0438\u043D\u0430 \u043D\u0435 \u043F\u043E \u043A\u0430\u043D\u0432\u0435 \u043F\u0440\u043E\u0435\u043A\u0442\u0430",
        R06: "\u0421\u043A\u0440\u043E\u043B\u043B \u043D\u0435 \u043F\u043E\u043C\u0435\u0447\u0435\u043D \u0432 \u0438\u043C\u0435\u043D\u0438",
        R07: "\u041F\u043E\u043B\u0443\u043F\u0440\u043E\u0437\u0440\u0430\u0447\u043D\u043E\u0441\u0442\u044C \u0444\u0440\u0435\u0439\u043C\u0430",
        R08: "\u0426\u0432\u0435\u0442 \u0431\u0435\u0437 \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u043E\u0439",
        R09: "\u0422\u0435\u043A\u0441\u0442 \u0431\u0435\u0437 \u0441\u0442\u0438\u043B\u044F",
        R10: "\u041D\u0435 \u0438\u0437 \u0434\u0438\u0437\u0430\u0439\u043D-\u0441\u0438\u0441\u0442\u0435\u043C\u044B",
        R12: "\u041D\u0435\u0442 auto layout",
        R15: "\u0422\u0435\u0445\u043D\u0438\u0447\u0435\u0441\u043A\u0430\u044F \u0437\u0430\u0433\u043B\u0443\u0448\u043A\u0430 \u0432 \u0442\u0435\u043A\u0441\u0442\u0435",
        R16: "\u0421\u043D\u044F\u0442\u043E \u0433\u043B\u0430\u0437\u043E\u043C",
        R17: "\u041D\u0430\u0440\u0438\u0441\u043E\u0432\u0430\u043D\u043E \u0432\u043C\u0435\u0441\u0442\u043E \u043A\u043E\u043C\u043F\u043E\u043D\u0435\u043D\u0442\u0430",
        R19: "\u0413\u0435\u043D\u0435\u0440\u0438\u043A-\u0438\u043C\u0435\u043D\u0430 \u0441\u043B\u043E\u0451\u0432",
        R20: "\u0421\u0438\u0441\u0442\u0435\u043C\u043D\u044B\u0435 \u0437\u043E\u043D\u044B \u043D\u0435 \u043D\u0430\u0437\u0432\u0430\u043D\u044B",
        R21: "\u0420\u0430\u0441\u0442\u0440\u043E\u0432\u0430\u044F \u0437\u0430\u043B\u0438\u0432\u043A\u0430 \u0431\u0435\u0437 \u043F\u043E\u043C\u0435\u0442\u043A\u0438",
        R23: "\u041D\u0435\u0442 \u043D\u0435\u0433\u0430\u0442\u0438\u0432\u043D\u044B\u0445 \u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0439",
        R28: "\u041B\u0438\u0448\u043D\u0438\u0435 \u043E\u0431\u0451\u0440\u0442\u043A\u0438",
        R29: "\u041F\u0440\u043E\u0441\u0438\u0442\u0441\u044F \u0432 \u043A\u043E\u043C\u043F\u043E\u043D\u0435\u043D\u0442",
        R30: "\u041E\u0442\u0441\u0442\u0443\u043F\u044B \u0438 \u0440\u0430\u0434\u0438\u0443\u0441\u044B \u043C\u0438\u043C\u043E \u0434\u0438\u0437\u0430\u0439\u043D-\u0441\u0438\u0441\u0442\u0435\u043C\u044B",
        R31: "\u0421\u043A\u0440\u0443\u0433\u043B\u0435\u043D\u0438\u044F \u043D\u0435 \u043A\u043E\u043D\u0446\u0435\u043D\u0442\u0440\u0438\u0447\u043D\u044B",
        B01: "\u041F\u043E\u0445\u043E\u0436\u0435 \u043D\u0430 \u043E\u043F\u0435\u0447\u0430\u0442\u043A\u0443",
        B02: "\u0414\u043B\u0438\u043D\u043D\u043E\u0435 \u0442\u0438\u0440\u0435 \u0432 \u043A\u043E\u0440\u043E\u0442\u043A\u043E\u043C \u0442\u0435\u043A\u0441\u0442\u0435",
        B03: "\u0421\u043B\u043E\u0432\u043E \u043D\u0435 \u0438\u0437 \u0441\u043B\u043E\u0432\u0430\u0440\u044F",
        B04: "\u0413\u0440\u0430\u0434\u0438\u0435\u043D\u0442 \u0431\u0435\u0437 \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u043E\u0439",
        B05: "\u0426\u0432\u0435\u0442 \u0438\u043A\u043E\u043D\u043A\u0438 \u0431\u0435\u0437 \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u043E\u0439",
        B06: "\u0426\u0432\u0435\u0442 \u0442\u0435\u043D\u0438 \u0431\u0435\u0437 \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u043E\u0439",
        B07: "\u041D\u0438\u0437\u043A\u0438\u0439 \u043A\u043E\u043D\u0442\u0440\u0430\u0441\u0442 \u0442\u0435\u043A\u0441\u0442\u0430"
      };
      var AUDIT_WHAT = {
        R01: "\u0421\u0441\u044B\u043B\u043A\u0430 \u0434\u043B\u044F \u0430\u0432\u0442\u043E\u0442\u0435\u0441\u0442\u0430 \u0434\u043E\u043B\u0436\u043D\u0430 \u0432\u0435\u0441\u0442\u0438 \u043D\u0430 \u043A\u043E\u043D\u043A\u0440\u0435\u0442\u043D\u043E\u0435 \u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435 \u044D\u043A\u0440\u0430\u043D\u0430, \u0430 \u043D\u0435 \u043D\u0430 \u0434\u043E\u0441\u043A\u0443 \u0441\u043E \u043C\u043D\u043E\u0436\u0435\u0441\u0442\u0432\u043E\u043C \u044D\u043A\u0440\u0430\u043D\u043E\u0432.",
        R02: "\u0418\u043C\u044F \u044D\u0442\u0430\u043B\u043E\u043D\u0430 \u0440\u0430\u0437\u0431\u0438\u0440\u0430\u0435\u0442\u0441\u044F \u0441\u043A\u0440\u0438\u043F\u0442\u043E\u043C \u043D\u0430 \u0447\u0430\u0441\u0442\u0438, \u043F\u043E\u044D\u0442\u043E\u043C\u0443 \u0444\u043E\u0440\u043C\u0430\u0442 \u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u0435\u043D \u0438 \u0438\u043C\u044F \u0434\u043E\u043B\u0436\u043D\u043E \u0431\u044B\u0442\u044C \u0443\u043D\u0438\u043A\u0430\u043B\u044C\u043D\u044B\u043C.",
        R03: "\u0421\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435 \u0432 \u0438\u043C\u0435\u043D\u0438 \u043F\u0435\u0440\u0435\u0447\u0438\u0441\u043B\u044F\u0435\u0442 \u0432\u0441\u0435 \u0438\u0437\u043C\u0435\u0440\u0435\u043D\u0438\u044F, \u043E\u0442 \u043A\u043E\u0442\u043E\u0440\u044B\u0445 \u043C\u0435\u043D\u044F\u0435\u0442\u0441\u044F \u0432\u0438\u0434 \u044D\u043A\u0440\u0430\u043D\u0430.",
        R04: "\u0422\u0435\u043C\u0430 \u0432 \u0438\u043C\u0435\u043D\u0438 \u0433\u043E\u0432\u043E\u0440\u0438\u0442 \u043F\u0440\u043E\u0433\u043E\u043D\u0443, \u043A\u0430\u043A\u043E\u0439 \u044D\u0442\u0430\u043B\u043E\u043D \u0441 \u043A\u0430\u043A\u0438\u043C \u0441\u0440\u0430\u0432\u043D\u0438\u0432\u0430\u0442\u044C.",
        R05: "\u042D\u043A\u0441\u043F\u043E\u0440\u0442 \u044D\u0442\u0430\u043B\u043E\u043D\u0430 \u0441\u043D\u0438\u043C\u0430\u0435\u0442\u0441\u044F \u0432 \u043A\u0430\u043D\u0432\u0435 \u043F\u0440\u043E\u0435\u043A\u0442\u0430: \u0434\u0440\u0443\u0433\u0430\u044F \u0448\u0438\u0440\u0438\u043D\u0430 \u0434\u0430\u0451\u0442 \u0440\u0430\u0441\u0445\u043E\u0436\u0434\u0435\u043D\u0438\u0435 \u043D\u0430 \u043A\u0430\u0436\u0434\u043E\u043C \u043F\u0440\u043E\u0433\u043E\u043D\u0435.",
        R06: "\u042D\u043A\u0440\u0430\u043D \u0432\u044B\u0448\u0435 \u0432\u0438\u0434\u0438\u043C\u043E\u0439 \u043E\u0431\u043B\u0430\u0441\u0442\u0438 \u0441\u043D\u0438\u043C\u0430\u0435\u0442\u0441\u044F \u0441\u043E \u0441\u043A\u0440\u043E\u043B\u043B\u043E\u043C, \u0438 \u044D\u0442\u043E \u0434\u043E\u043B\u0436\u043D\u043E \u0431\u044B\u0442\u044C \u0432\u0438\u0434\u043D\u043E \u043F\u043E \u0438\u043C\u0435\u043D\u0438.",
        R07: "\u041F\u043E\u043B\u0443\u043F\u0440\u043E\u0437\u0440\u0430\u0447\u043D\u043E\u0441\u0442\u044C \u0443\u0445\u043E\u0434\u0438\u0442 \u0432 \u044D\u043A\u0441\u043F\u043E\u0440\u0442: \u044D\u0442\u0430\u043B\u043E\u043D \u043F\u043E\u043B\u0443\u0447\u0438\u0442\u0441\u044F \u0432\u044B\u0446\u0432\u0435\u0442\u0448\u0438\u043C.",
        R08: "\u0421\u043F\u043B\u043E\u0448\u043D\u044B\u0435 \u0437\u0430\u043B\u0438\u0432\u043A\u0438 \u0438 \u043E\u0431\u0432\u043E\u0434\u043A\u0438 \u043D\u0435 \u043F\u0440\u0438\u0432\u044F\u0437\u0430\u043D\u044B \u043A \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u043E\u0439 \u0431\u0438\u0431\u043B\u0438\u043E\u0442\u0435\u043A\u0438 \u2014 \u0430\u0432\u0442\u043E\u0441\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u0435 \u0446\u0432\u0435\u0442\u0430 \u043D\u0435\u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E.",
        R09: "\u0422\u0435\u043A\u0441\u0442\u044B \u0431\u0435\u0437 \u0442\u0435\u043A\u0441\u0442\u043E\u0432\u043E\u0433\u043E \u0441\u0442\u0438\u043B\u044F \u0431\u0438\u0431\u043B\u0438\u043E\u0442\u0435\u043A\u0438: \u0448\u0440\u0438\u0444\u0442 \u0438 \u0440\u0430\u0437\u043C\u0435\u0440 \u043D\u0435 \u0441 \u0447\u0435\u043C \u0441\u0432\u0435\u0440\u0438\u0442\u044C.",
        R10: "\u041F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u044B\u0435 \u0438\u043B\u0438 \u0441\u0442\u0438\u043B\u0438 \u0437\u0430\u0432\u0435\u0434\u0435\u043D\u044B \u0432\u043D\u0443\u0442\u0440\u0438 \u0444\u0430\u0439\u043B\u0430, \u0430 \u043D\u0435 \u0432\u0437\u044F\u0442\u044B \u0438\u0437 \u0431\u0438\u0431\u043B\u0438\u043E\u0442\u0435\u043A\u0438 \u0434\u0438\u0437\u0430\u0439\u043D-\u0441\u0438\u0441\u0442\u0435\u043C\u044B.",
        R12: "\u041A\u043E\u043D\u0442\u0435\u0439\u043D\u0435\u0440\u044B \u0441 \u0442\u0435\u043A\u0441\u0442\u043E\u043C \u0431\u0435\u0437 auto layout: \u0433\u0435\u043E\u043C\u0435\u0442\u0440\u0438\u044F \u0441\u0440\u0430\u0432\u043D\u0438\u0432\u0430\u0435\u0442\u0441\u044F \u0441 \u0448\u0438\u0440\u043E\u043A\u0438\u043C \u0434\u043E\u043F\u0443\u0441\u043A\u043E\u043C.",
        R15: "\u0422\u0435\u0445\u043D\u0438\u0447\u0435\u0441\u043A\u0438\u0435 \u0437\u0430\u0433\u043B\u0443\u0448\u043A\u0438 \u043F\u043E\u043F\u0430\u0434\u0443\u0442 \u0432 \u044D\u0442\u0430\u043B\u043E\u043D \u043A\u0430\u043A \u043D\u0430\u0441\u0442\u043E\u044F\u0449\u0438\u0439 \u0442\u0435\u043A\u0441\u0442.",
        R16: "\u0421\u043A\u0440\u044B\u0442\u044B\u0435 \u0441\u043B\u043E\u0438 \u043F\u043E\u043F\u0430\u0434\u0443\u0442 \u0432 \u044D\u0442\u0430\u043B\u043E\u043D \u043A\u0430\u043A \u0441\u043E\u0434\u0435\u0440\u0436\u0438\u043C\u043E\u0435, \u043A\u043E\u0442\u043E\u0440\u043E\u0433\u043E \u043D\u0430 \u044D\u043A\u0440\u0430\u043D\u0435 \u043D\u0435\u0442.",
        R17: "\u0418\u043D\u0442\u0435\u0440\u0430\u043A\u0442\u0438\u0432 \u043D\u0430\u0440\u0438\u0441\u043E\u0432\u0430\u043D \u0440\u0443\u043A\u0430\u043C\u0438, \u0430 \u043D\u0435 \u0432\u0437\u044F\u0442 \u0438\u0437 \u0431\u0438\u0431\u043B\u0438\u043E\u0442\u0435\u043A\u0438.",
        R19: "\u0421\u043B\u043E\u0438 \u0441 \u0433\u0435\u043D\u0435\u0440\u0438\u043A-\u0438\u043C\u0435\u043D\u0430\u043C\u0438 \u0432 \u043E\u0442\u0447\u0451\u0442\u0435 \u043F\u0440\u043E\u0433\u043E\u043D\u0430 \u043D\u0435\u0447\u0435\u043C \u043D\u0430\u0437\u0432\u0430\u0442\u044C.",
        R20: "\u0421\u0438\u0441\u0442\u0435\u043C\u043D\u0443\u044E \u0437\u043E\u043D\u0443 \u043D\u0435\u0447\u0435\u043C \u0438\u0441\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0438\u0437 \u0441\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u044F, \u0438 \u043E\u043D\u0430 \u0431\u0443\u0434\u0435\u0442 \u0440\u0430\u0441\u0445\u043E\u0434\u0438\u0442\u044C\u0441\u044F \u043D\u0430 \u043A\u0430\u0436\u0434\u043E\u043C \u043F\u0440\u043E\u0433\u043E\u043D\u0435.",
        R21: "\u0420\u0430\u0441\u0442\u0440\u043E\u0432\u044B\u0435 \u0437\u0430\u043B\u0438\u0432\u043A\u0438 \u043C\u0435\u043D\u044F\u044E\u0442\u0441\u044F \u043E\u0442 \u0430\u043A\u043A\u0430\u0443\u043D\u0442\u0430 \u043A \u0430\u043A\u043A\u0430\u0443\u043D\u0442\u0443, \u0430 \u043E\u0431\u043B\u0430\u0441\u0442\u044C \u043D\u0435 \u043F\u043E\u043C\u0435\u0447\u0435\u043D\u0430 \u043A\u0430\u043A \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u0430\u044F.",
        R23: "\u0421\u0440\u0435\u0434\u0438 \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0445 \u0443\u0437\u043B\u043E\u0432 \u043D\u0435\u0442 \u043D\u0435\u0433\u0430\u0442\u0438\u0432\u043D\u044B\u0445 \u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0439.",
        R28: "\u0424\u0440\u0435\u0439\u043C \u0441 \u0435\u0434\u0438\u043D\u0441\u0442\u0432\u0435\u043D\u043D\u044B\u043C \u0440\u0435\u0431\u0451\u043D\u043A\u043E\u043C \u0442\u043E\u0433\u043E \u0436\u0435 \u0440\u0430\u0437\u043C\u0435\u0440\u0430, \u0431\u0435\u0437 \u0437\u0430\u043B\u0438\u0432\u043A\u0438 \u0438 \u043E\u0442\u0441\u0442\u0443\u043F\u043E\u0432: \u043B\u0438\u0448\u043D\u0438\u0439 \u0443\u0440\u043E\u0432\u0435\u043D\u044C \u0443\u0434\u043B\u0438\u043D\u044F\u0435\u0442 \u043F\u0443\u0442\u044C \u043A \u0441\u043B\u043E\u044E \u0432 \u043E\u0442\u0447\u0451\u0442\u0435.",
        R29: "\u0411\u043B\u043E\u043A \u043F\u043E\u0432\u0442\u043E\u0440\u044F\u0435\u0442\u0441\u044F \u043D\u0430 \u043D\u0435\u0441\u043A\u043E\u043B\u044C\u043A\u0438\u0445 \u044D\u043A\u0440\u0430\u043D\u0430\u0445 \u0438 \u0441\u043E\u0431\u0440\u0430\u043D \u0440\u0443\u043A\u0430\u043C\u0438, \u0430 \u043D\u0435 \u0438\u043D\u0441\u0442\u0430\u043D\u0441\u043E\u043C \u043A\u043E\u043C\u043F\u043E\u043D\u0435\u043D\u0442\u0430.",
        R30: "\u041E\u0442\u0441\u0442\u0443\u043F\u044B \u0438 \u0440\u0430\u0434\u0438\u0443\u0441\u044B \u0437\u0430\u0434\u0430\u043D\u044B \u0447\u0438\u0441\u043B\u043E\u043C, \u0430 \u043D\u0435 \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u043E\u0439 \u0434\u0438\u0437\u0430\u0439\u043D-\u0441\u0438\u0441\u0442\u0435\u043C\u044B.",
        R31: "\u0421\u043A\u0440\u0443\u0433\u043B\u0435\u043D\u0438\u044F \u043D\u0435 \u043A\u043E\u043D\u0446\u0435\u043D\u0442\u0440\u0438\u0447\u043D\u044B: \u0443 \u0432\u043B\u043E\u0436\u0435\u043D\u043D\u043E\u0433\u043E \u0431\u043B\u043E\u043A\u0430 \u0440\u0430\u0434\u0438\u0443\u0441 \u0434\u043E\u043B\u0436\u0435\u043D \u0431\u044B\u0442\u044C \u043C\u0435\u043D\u044C\u0448\u0435 \u0432\u043D\u0435\u0448\u043D\u0435\u0433\u043E \u0440\u043E\u0432\u043D\u043E \u043D\u0430 \u0432\u0435\u043B\u0438\u0447\u0438\u043D\u0443 \u043E\u0442\u0441\u0442\u0443\u043F\u0430.",
        B01: "\u0412 \u0442\u0435\u043A\u0441\u0442\u0435 \u0435\u0441\u0442\u044C \u0442\u043E, \u0447\u0442\u043E \u043E\u0431\u044B\u0447\u043D\u043E \u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0435\u0442\u0441\u044F \u043E\u043F\u0435\u0447\u0430\u0442\u043A\u043E\u0439: \u0431\u0443\u043A\u0432\u0430 \u0438\u0437 \u0447\u0443\u0436\u043E\u0433\u043E \u0430\u043B\u0444\u0430\u0432\u0438\u0442\u0430, \u0434\u0432\u043E\u0439\u043D\u043E\u0439 \u043F\u0440\u043E\u0431\u0435\u043B, \u043F\u0440\u043E\u0431\u0435\u043B \u043F\u0435\u0440\u0435\u0434 \u0437\u043D\u0430\u043A\u043E\u043C.",
        B02: "\u0412 \u043A\u043E\u0440\u043E\u0442\u043A\u043E\u043C \u0438\u043D\u0442\u0435\u0440\u0444\u0435\u0439\u0441\u043D\u043E\u043C \u0442\u0435\u043A\u0441\u0442\u0435 \u0434\u043B\u0438\u043D\u043D\u043E\u0435 \u0442\u0438\u0440\u0435 \u043F\u043E\u0447\u0442\u0438 \u0432\u0441\u0435\u0433\u0434\u0430 \u043B\u0438\u0448\u043D\u0435\u0435.",
        B03: "\u0421\u043B\u043E\u0432\u0430 \u043D\u0435\u0442 \u043D\u0438 \u0432 \u0440\u0443\u0441\u0441\u043A\u043E\u043C, \u043D\u0438 \u0432 \u0430\u043D\u0433\u043B\u0438\u0439\u0441\u043A\u043E\u043C \u0441\u043B\u043E\u0432\u0430\u0440\u0435, \u0438 \u0432 \u043C\u0430\u043A\u0435\u0442\u0430\u0445 \u043E\u043D\u043E \u0432\u0441\u0442\u0440\u0435\u0447\u0430\u0435\u0442\u0441\u044F \u043E\u0434\u0438\u043D-\u0434\u0432\u0430 \u0440\u0430\u0437\u0430.",
        B04: "\u0426\u0432\u0435\u0442\u0430 \u0432 \u0433\u0440\u0430\u0434\u0438\u0435\u043D\u0442\u0435 \u0437\u0430\u0434\u0430\u043D\u044B \u0432\u0440\u0443\u0447\u043D\u0443\u044E: \u043D\u0438 \u043E\u0434\u0438\u043D \u0441\u0442\u043E\u043F \u043D\u0435 \u043F\u0440\u0438\u0432\u044F\u0437\u0430\u043D \u043A \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u043E\u0439 \u0431\u0438\u0431\u043B\u0438\u043E\u0442\u0435\u043A\u0438. \u041F\u0440\u0430\u0432\u0438\u043B\u043E R08 \u0441\u043C\u043E\u0442\u0440\u0438\u0442 \u0442\u043E\u043B\u044C\u043A\u043E \u0441\u043F\u043B\u043E\u0448\u043D\u044B\u0435 \u0437\u0430\u043B\u0438\u0432\u043A\u0438 \u0438 \u0433\u0440\u0430\u0434\u0438\u0435\u043D\u0442\u044B \u043D\u0435 \u0440\u0430\u0437\u0431\u0438\u0440\u0430\u0435\u0442 \u0432\u043E\u0432\u0441\u0435.",
        B05: "\u0417\u0430\u043B\u0438\u0432\u043A\u0430 \u0432\u0435\u043A\u0442\u043E\u0440\u043D\u043E\u0439 \u0444\u0438\u0433\u0443\u0440\u044B \u0437\u0430\u0434\u0430\u043D\u0430 \u0432\u0440\u0443\u0447\u043D\u0443\u044E. R08 \u0432\u0435\u043A\u0442\u043E\u0440\u044B \u043D\u0435 \u0440\u0430\u0437\u0431\u0438\u0440\u0430\u0435\u0442, \u0445\u043E\u0442\u044F \u0446\u0432\u0435\u0442 \u0438\u043A\u043E\u043D\u043A\u0438 \u0441\u0440\u0430\u0432\u043D\u0438\u0432\u0430\u0435\u0442\u0441\u044F \u043D\u0430 \u043F\u0440\u043E\u0433\u043E\u043D\u0435 \u0442\u0430\u043A \u0436\u0435, \u043A\u0430\u043A \u043B\u044E\u0431\u043E\u0439 \u0434\u0440\u0443\u0433\u043E\u0439.",
        B06: "\u0426\u0432\u0435\u0442 \u0442\u0435\u043D\u0438 \u0438\u043B\u0438 \u0441\u0432\u0435\u0447\u0435\u043D\u0438\u044F \u0437\u0430\u0434\u0430\u043D \u0432\u0440\u0443\u0447\u043D\u0443\u044E. \u042D\u0444\u0444\u0435\u043A\u0442\u044B \u043D\u0435 \u0440\u0430\u0437\u0431\u0438\u0440\u0430\u0435\u0442 \u043D\u0438 \u043E\u0434\u043D\u043E \u043F\u0440\u0430\u0432\u0438\u043B\u043E \u0447\u0435\u043A-\u043B\u0438\u0441\u0442\u0430, \u0430 \u0432 \u044D\u043A\u0441\u043F\u043E\u0440\u0442 \u043E\u043D\u0438 \u043F\u043E\u043F\u0430\u0434\u0430\u044E\u0442.",
        B07: "\u0422\u0435\u043A\u0441\u0442 \u0447\u0438\u0442\u0430\u0435\u0442\u0441\u044F \u043F\u043B\u043E\u0445\u043E: \u043A\u043E\u043D\u0442\u0440\u0430\u0441\u0442 \u0441 \u0444\u043E\u043D\u043E\u043C \u043D\u0438\u0436\u0435 WCAG AA \u2014 4.5:1 \u0434\u043B\u044F \u043E\u0431\u044B\u0447\u043D\u043E\u0433\u043E \u0442\u0435\u043A\u0441\u0442\u0430 \u0438 3:1 \u0434\u043B\u044F \u043A\u0440\u0443\u043F\u043D\u043E\u0433\u043E (\u043E\u0442 24 px \u0438\u043B\u0438 \u043E\u0442 18.66 px \u0436\u0438\u0440\u043D\u044B\u043C)."
      };
      var AUDIT_HINTS = {
        R01: "\u0432\u043E\u0437\u044C\u043C\u0438\u0442\u0435 \u0441\u0441\u044B\u043B\u043A\u0443 \u043D\u0430 \u043A\u043E\u043D\u043A\u0440\u0435\u0442\u043D\u044B\u0439 \u044D\u043A\u0440\u0430\u043D \u0432\u043D\u0443\u0442\u0440\u0438 \u043F\u043E\u043B\u043E\u0442\u043D\u0430 \u2014 \u0438\u043B\u0438 \u0432\u044B\u0434\u0435\u043B\u0438\u0442\u0435 \u044D\u0442\u043E\u0442 \u044D\u043A\u0440\u0430\u043D \u0438 \u0437\u0430\u043F\u0443\u0441\u0442\u0438\u0442\u0435 Find \u0435\u0449\u0451 \u0440\u0430\u0437.",
        R02: "\u043F\u0435\u0440\u0435\u0438\u043C\u0435\u043D\u0443\u0439\u0442\u0435 \u043F\u043E \u0444\u043E\u0440\u043C\u0430\u0442\u0443 \xAB\u042D\u043A\u0440\u0430\u043D / \u0411\u043B\u043E\u043A / \u0421\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435 / \u0422\u0435\u043C\u0430\xBB, \u043D\u0430\u043F\u0440\u0438\u043C\u0435\u0440 \xAB\u041F\u0440\u043E\u0444\u0438\u043B\u044C / \u041A\u0430\u0440\u0442\u043E\u0447\u043A\u0430 / \u0413\u043E\u0441\u0442\u044C / Light\xBB.",
        R03: "\u043F\u0435\u0440\u0435\u0447\u0438\u0441\u043B\u0438\u0442\u0435 \u0432 \u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0438 \u0432\u0441\u0435 \u0438\u0437\u043C\u0435\u0440\u0435\u043D\u0438\u044F: \u043F\u043E\u043B, \u0440\u0430\u043D\u0433, \u0447\u0442\u043E \u043E\u0442\u043A\u0440\u044B\u0442\u043E, \u0435\u0441\u0442\u044C \u043B\u0438 \u043A\u043B\u0443\u0431.",
        R04: "\u0434\u043E\u043F\u0438\u0448\u0438\u0442\u0435 \u0432 \u043A\u043E\u043D\u0435\u0446 \u0438\u043C\u0435\u043D\u0438 \xAB / Light\xBB \u0438\u043B\u0438 \xAB / Dark\xBB.",
        R05: "\u043F\u043E\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u044D\u043A\u0440\u0430\u043D\u0443 \u0448\u0438\u0440\u0438\u043D\u0443 540; \u0431\u043B\u043E\u043A \u0432\u043D\u0443\u0442\u0440\u0438 \u044D\u043A\u0440\u0430\u043D\u0430 \u0434\u0435\u0440\u0436\u0438\u0442\u0435 \u0432 \u0434\u0438\u0430\u043F\u0430\u0437\u043E\u043D\u0435 484\u2013540.",
        R06: "\u0434\u043E\u043F\u0438\u0448\u0438\u0442\u0435 \u0432 \u0438\u043C\u044F \u0441\u043B\u043E\u0432\u043E \xAB\u0441\u043A\u0440\u043E\u043B\u043B\xBB \u2014 \u043F\u0440\u043E\u0433\u043E\u043D \u0441\u043D\u0438\u043C\u0435\u0442 \u044D\u043A\u0440\u0430\u043D \u0446\u0435\u043B\u0438\u043A\u043E\u043C.",
        R07: "\u0432\u0435\u0440\u043D\u0438\u0442\u0435 \u0444\u0440\u0435\u0439\u043C\u0443 \u043D\u0435\u043F\u0440\u043E\u0437\u0440\u0430\u0447\u043D\u043E\u0441\u0442\u044C 100 %, \u0430 \u0437\u0430\u0442\u0435\u043C\u043D\u0435\u043D\u0438\u0435 \u0434\u0435\u0440\u0436\u0438\u0442\u0435 \u043E\u0442\u0434\u0435\u043B\u044C\u043D\u044B\u043C \u0441\u043B\u043E\u0435\u043C-\u043F\u043E\u0434\u043B\u043E\u0436\u043A\u043E\u0439.",
        R08: "\u043F\u0440\u0438\u0432\u044F\u0436\u0438\u0442\u0435 \u0437\u0430\u043B\u0438\u0432\u043A\u0443 \u043A \u0442\u043E\u043A\u0435\u043D\u0443 \u0434\u0438\u0437\u0430\u0439\u043D-\u0441\u0438\u0441\u0442\u0435\u043C\u044B; \u043E\u0434\u043D\u043E\u0437\u043D\u0430\u0447\u043D\u044B\u0435 \u0441\u043B\u0443\u0447\u0430\u0438 \u0447\u0438\u043D\u0438\u0442 \u043A\u043D\u043E\u043F\u043A\u0430 Fix.",
        R09: "\u043D\u0430\u0437\u043D\u0430\u0447\u044C\u0442\u0435 \u0442\u0435\u043A\u0441\u0442\u0443 \u0442\u0435\u043A\u0441\u0442\u043E\u0432\u044B\u0439 \u0441\u0442\u0438\u043B\u044C \u0438\u0437 \u0431\u0438\u0431\u043B\u0438\u043E\u0442\u0435\u043A\u0438.",
        R10: "\u0437\u0430\u043C\u0435\u043D\u0438\u0442\u0435 \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u0443\u044E \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u0443\u044E \u0438\u043B\u0438 \u0441\u0442\u0438\u043B\u044C \u043D\u0430 \u0442\u043E\u043A\u0435\u043D \u0434\u0438\u0437\u0430\u0439\u043D-\u0441\u0438\u0441\u0442\u0435\u043C\u044B \u2014 \u043F\u043E \u0444\u0430\u0439\u043B\u043E\u0432\u043E\u043C\u0443 \u0430\u0432\u0442\u043E\u0441\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u0435 \u043D\u0435\u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E.",
        R12: "\u0432\u043A\u043B\u044E\u0447\u0438\u0442\u0435 \u043A\u043E\u043D\u0442\u0435\u0439\u043D\u0435\u0440\u0443 auto layout, \u0447\u0442\u043E\u0431\u044B \u043F\u043E\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u0441\u0447\u0438\u0442\u0430\u043B\u043E\u0441\u044C, \u0430 \u043D\u0435 \u0437\u0430\u043C\u0435\u0440\u044F\u043B\u043E\u0441\u044C.",
        R15: "\u0432\u043F\u0438\u0448\u0438\u0442\u0435 \u0440\u0435\u0430\u043B\u044C\u043D\u044B\u0439 \u0442\u0435\u043A\u0441\u0442 \u0438\u043B\u0438 \u043F\u043E\u043C\u0435\u0442\u044C\u0442\u0435 \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u043E\u0439 {\u2026}.",
        R16: "\u0443\u0434\u0430\u043B\u0438\u0442\u0435 \u0441\u043B\u043E\u0439, \u0435\u0441\u043B\u0438 \u043E\u043D \u043E\u0441\u0442\u0430\u043B\u0441\u044F \u043E\u0442 \u043F\u0440\u043E\u0448\u043B\u043E\u0439 \u0432\u0435\u0440\u0441\u0438\u0438, \u0438\u043B\u0438 \u0432\u044B\u043D\u0435\u0441\u0438\u0442\u0435 \u0435\u0433\u043E \u0432 \u0432\u0430\u0440\u0438\u0430\u043D\u0442 \u043A\u043E\u043C\u043F\u043E\u043D\u0435\u043D\u0442\u0430.",
        R17: "\u0441\u043E\u0431\u0435\u0440\u0438\u0442\u0435 \u044D\u043B\u0435\u043C\u0435\u043D\u0442 \u0438\u043D\u0441\u0442\u0430\u043D\u0441\u043E\u043C \u043A\u043E\u043C\u043F\u043E\u043D\u0435\u043D\u0442\u0430 \u0438\u0437 \u0431\u0438\u0431\u043B\u0438\u043E\u0442\u0435\u043A\u0438.",
        R19: "\u0434\u0430\u0439\u0442\u0435 \u0441\u043B\u043E\u044E \u043E\u0441\u043C\u044B\u0441\u043B\u0435\u043D\u043D\u043E\u0435 \u0438\u043C\u044F \u2014 \u043E\u043D\u043E \u043F\u043E\u043F\u0430\u0434\u0451\u0442 \u0432 \u043E\u0442\u0447\u0451\u0442 \u043F\u0440\u043E\u0433\u043E\u043D\u0430.",
        R20: "\u0434\u043E\u0431\u0430\u0432\u044C\u0442\u0435 \u0441\u043B\u043E\u0438 \u0441 \u0438\u043C\u0435\u043D\u0430\u043C\u0438 Notch \u0438\u043B\u0438 Status bar \u0441\u0432\u0435\u0440\u0445\u0443 \u0438 Home indicator \u0441\u043D\u0438\u0437\u0443.",
        R21: "\u0434\u043E\u0431\u0430\u0432\u044C\u0442\u0435 \u0432 \u0438\u043C\u044F \u0441\u043B\u043E\u044F {\u2026} \u0438\u043B\u0438 \u0441\u043B\u043E\u0432\u043E avatar / photo \u2014 \u043E\u0431\u043B\u0430\u0441\u0442\u044C \u0441\u0442\u0430\u043D\u0435\u0442 \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u043E\u0439.",
        R23: "\u043D\u0430\u0440\u0438\u0441\u0443\u0439\u0442\u0435 \u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u044F \xAB\u041E\u0448\u0438\u0431\u043A\u0430\xBB, \xAB\u041F\u0443\u0441\u0442\u043E\xBB, \xAB\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430\xBB, \xAB\u0422\u043E\u0441\u0442\xBB, \xAB\u0417\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D\xBB \u2014 \u0438\u043D\u0430\u0447\u0435 \u0438\u0445 \u043D\u0435\u043A\u043E\u043C\u0443 \u043F\u0440\u043E\u0432\u0435\u0440\u044F\u0442\u044C.",
        R28: "\u0443\u0434\u0430\u043B\u0438\u0442\u0435 \u043E\u0431\u0451\u0440\u0442\u043A\u0443 \u0432\u0440\u0443\u0447\u043D\u0443\u044E: \u043E\u043D\u0430 \u043C\u043E\u0436\u0435\u0442 \u043D\u0435\u0441\u0442\u0438 layout \u0438\u043B\u0438 \u043E\u0431\u0440\u0435\u0437\u043A\u0443, \u043A\u043E\u0442\u043E\u0440\u0443\u044E \u0441\u043A\u0440\u0438\u043F\u0442 \u043D\u0435 \u043F\u0435\u0440\u0435\u043D\u0435\u0441\u0451\u0442 \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E.",
        R29: "\u0441\u043E\u0431\u0435\u0440\u0438\u0442\u0435 \u0431\u043B\u043E\u043A \u043A\u043E\u043C\u043F\u043E\u043D\u0435\u043D\u0442\u043E\u043C \u0438 \u0440\u0430\u0441\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u0438\u043D\u0441\u0442\u0430\u043D\u0441\u0430\u043C\u0438 \u2014 \u0438\u043D\u0430\u0447\u0435 \u043F\u0440\u0430\u0432\u043A\u0443 \u043F\u0440\u0438\u0434\u0451\u0442\u0441\u044F \u0432\u043D\u043E\u0441\u0438\u0442\u044C \u0441\u0442\u043E\u043B\u044C\u043A\u043E \u0436\u0435 \u0440\u0430\u0437.",
        R30: "\u043F\u0440\u0438\u0432\u044F\u0436\u0438\u0442\u0435 \u043E\u0442\u0441\u0442\u0443\u043F\u044B \u0438 \u0440\u0430\u0434\u0438\u0443\u0441\u044B \u043A \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u044B\u043C \u0434\u0438\u0437\u0430\u0439\u043D-\u0441\u0438\u0441\u0442\u0435\u043C\u044B.",
        R31: "\u0432\u043D\u0443\u0442\u0440\u0435\u043D\u043D\u0438\u0439 \u0440\u0430\u0434\u0438\u0443\u0441 = \u0432\u043D\u0435\u0448\u043D\u0438\u0439 \u043C\u0438\u043D\u0443\u0441 \u043E\u0442\u0441\u0442\u0443\u043F; \u043E\u0434\u043D\u043E\u0437\u043D\u0430\u0447\u043D\u044B\u0435 \u0441\u043B\u0443\u0447\u0430\u0438 \u0447\u0438\u043D\u0438\u0442 \u043A\u043D\u043E\u043F\u043A\u0430 Radius.",
        B01: "\u043F\u0435\u0440\u0435\u043D\u0430\u0431\u0435\u0440\u0438\u0442\u0435 \u0441\u043B\u043E\u0432\u043E \u0432 \u043E\u0434\u043D\u043E\u0439 \u0440\u0430\u0441\u043A\u043B\u0430\u0434\u043A\u0435; \u043B\u0438\u0448\u043D\u0438\u0435 \u043F\u0440\u043E\u0431\u0435\u043B\u044B \u0443\u0431\u0435\u0440\u0438\u0442\u0435. \u041B\u0430\u0442\u0438\u043D\u0441\u043A\u0430\u044F \u0431\u0443\u043A\u0432\u0430 \u0432\u043D\u0443\u0442\u0440\u0438 \u0440\u0443\u0441\u0441\u043A\u043E\u0433\u043E \u0441\u043B\u043E\u0432\u0430 \u043B\u043E\u043C\u0430\u0435\u0442 \u0441\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u0435 \u0442\u0435\u043A\u0441\u0442\u0430 \u043D\u0430\u043C\u0435\u0440\u0442\u0432\u043E.",
        B02: "\u0437\u0430\u043C\u0435\u043D\u0438\u0442\u0435 \u043D\u0430 \u0434\u0432\u043E\u0435\u0442\u043E\u0447\u0438\u0435 \u0438\u043B\u0438 \u0437\u0430\u043F\u044F\u0442\u0443\u044E, \u043B\u0438\u0431\u043E \u0440\u0430\u0437\u0431\u0435\u0439\u0442\u0435 \u043D\u0430 \u0434\u0432\u0435 \u0441\u0442\u0440\u043E\u043A\u0438.",
        B04: "\u043F\u0440\u0438\u0432\u044F\u0436\u0438\u0442\u0435 \u043A\u0430\u0436\u0434\u044B\u0439 \u0441\u0442\u043E\u043F \u0433\u0440\u0430\u0434\u0438\u0435\u043D\u0442\u0430 \u043A \u0442\u043E\u043A\u0435\u043D\u0443 \u0434\u0438\u0437\u0430\u0439\u043D-\u0441\u0438\u0441\u0442\u0435\u043C\u044B \u2014 \u0441\u0442\u043E\u043F \u0434\u0435\u0440\u0436\u0438\u0442 \u0441\u0432\u043E\u044E \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u0443\u044E \u043E\u0442\u0434\u0435\u043B\u044C\u043D\u043E \u043E\u0442 \u0437\u0430\u043B\u0438\u0432\u043A\u0438.",
        B05: "\u043F\u0440\u0438\u0432\u044F\u0436\u0438\u0442\u0435 \u0437\u0430\u043B\u0438\u0432\u043A\u0443 \u0438\u043A\u043E\u043D\u043A\u0438 \u043A \u0442\u043E\u043A\u0435\u043D\u0443; \u0435\u0441\u043B\u0438 \u0438\u043A\u043E\u043D\u043A\u0430 \u043F\u0440\u0438\u0445\u043E\u0434\u0438\u0442 \u0438\u0437 \u0431\u0438\u0431\u043B\u0438\u043E\u0442\u0435\u043A\u0438, \u043F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435, \u0447\u0442\u043E \u0446\u0432\u0435\u0442 \u0437\u0430\u0434\u0430\u043D \u0432 \u0441\u0430\u043C\u043E\u043C \u043A\u043E\u043C\u043F\u043E\u043D\u0435\u043D\u0442\u0435, \u0430 \u043D\u0435 \u043F\u0435\u0440\u0435\u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0451\u043D \u0437\u0434\u0435\u0441\u044C.",
        B06: "\u043F\u0440\u0438\u0432\u044F\u0436\u0438\u0442\u0435 \u0446\u0432\u0435\u0442 \u044D\u0444\u0444\u0435\u043A\u0442\u0430 \u043A \u0442\u043E\u043A\u0435\u043D\u0443 \u0438\u043B\u0438 \u0432\u044B\u043D\u0435\u0441\u0438\u0442\u0435 \u044D\u0444\u0444\u0435\u043A\u0442 \u0432 \u0441\u0442\u0438\u043B\u044C \u0431\u0438\u0431\u043B\u0438\u043E\u0442\u0435\u043A\u0438.",
        B07: "\u0432\u043E\u0437\u044C\u043C\u0438\u0442\u0435 \u0431\u043E\u043B\u0435\u0435 \u0442\u0451\u043C\u043D\u044B\u0439 (\u0438\u043B\u0438 \u043D\u0430 \u0442\u0451\u043C\u043D\u043E\u043C \u0444\u043E\u043D\u0435 \u2014 \u0431\u043E\u043B\u0435\u0435 \u0441\u0432\u0435\u0442\u043B\u044B\u0439) \u0442\u043E\u043A\u0435\u043D \u0442\u0435\u043A\u0441\u0442\u0430; \u0435\u0441\u043B\u0438 \u0446\u0432\u0435\u0442 \u0437\u0430\u0434\u0430\u043D \u043D\u0430\u043C\u0435\u0440\u0435\u043D\u043D\u043E \u0434\u043B\u044F \u043D\u0435\u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0433\u043E \u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u044F, \u043E\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u043A\u0430\u043A \u0435\u0441\u0442\u044C.",
        B03: "\u043F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043D\u0430\u043F\u0438\u0441\u0430\u043D\u0438\u0435. \u0415\u0441\u043B\u0438 \u0441\u043B\u043E\u0432\u043E \u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u043E\u0435 \u0438 \u043F\u0440\u043E\u0441\u0442\u043E \u0440\u0435\u0434\u043A\u043E\u0435 \u2014 \u043F\u0440\u043E\u0434\u0443\u043A\u0442\u043E\u0432\u043E\u0435 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0435, \u0438\u043C\u044F, \u0441\u043B\u0435\u043D\u0433 \u2014 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 \u0435\u0433\u043E \u0432 \u043C\u0430\u043A\u0435\u0442\u0430\u0445 \u0435\u0449\u0451 \u0440\u0430\u0437, \u0438 \u043F\u0440\u0430\u0432\u0438\u043B\u043E \u0437\u0430\u043C\u043E\u043B\u0447\u0438\u0442."
      };
      var NODE_NAME_RE = /^[^/]+ \/ ([^/]+ \/ )?[^/]+ \/ (Light|Dark)\s*$/;
      var GENERIC_NAME_RE = /^(Frame|Group|Rectangle|Ellipse|Component|Vector|Line|Polygon|Star|Slice|Union|Subtract|Intersect|Exclude) ?\d*$/i;
      var PLACEHOLDER_TEXTS = /* @__PURE__ */ new Set(["sub text", "subtext", "user name", "username", "text", "label", "lable", "lorem ipsum", "lorem", "placeholder", "title", "button", "name", "value", "heading", "body", "caption", "description"]);
      var SYSTEM_LAYER_NAMES = ["notch", "status bar", "statusbar", "dynamic island", "home indicator", "navigation bottom bars"];
      var INTERACTIVE_RE = /\b(button|switch|toggle|tab|input|radio|checkbox|slider|chip)\b/i;
      var STATE_WIDGET_RE = /switch|radio|toggle|checkbox|(^|[^bc])lock/i;
      var STATE_HINT_RE = /(Доступно с|Недоступно|Требуется|уровня VIP|Заблокирован|Locked|Unavailable)/i;
      var NEGATIVE_STATE_RE = /(Ошибк|Пуст|Загрузк|Тост|Хинт|Модалк|Заблокирован|Error|Empty|Loading|Toast|Locked|Skeleton)/i;
      var MIXED_ALPHABET_RE = /[A-Za-z][А-Яа-яЁё]|[А-Яа-яЁё][A-Za-z]/;
      var DOUBLE_SPACE_RE = /\S {2,}\S/;
      var SPACE_BEFORE_PUNCT_RE = /\s[.,!?:;]/;
      var LONG_DASH_RE = /[—–]/;
      var TIGHT_DASH_RE = /\S[—–]\S/;
      var SHORT_TEXT_LIMIT = 50;
      var WORD_SPLIT_RE = /[^A-Za-zА-Яа-яЁё\u0301-]+/;
      var WORD_KNOWN_AT = 3;
      var IMAGE_MARKED_RE = /avatar|photo|image|аватар|фото|картинк|\{/i;
      var SCROLL_RE = /скролл|scroll/i;
      var CANVAS_WIDTH = 540;
      var BOARD_WIDTH = 600;
      var SCREEN_HEIGHT = 900;
      var SCROLL_HEIGHT = 1180;
      var REPEAT_THRESHOLD = 3;
      var SPACING_FIELDS = ["itemSpacing", "paddingLeft", "paddingRight", "paddingTop", "paddingBottom"];
      var RADIUS_FIELDS = ["cornerRadius", "topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"];
      var LIBRARY_SCAN_LIMIT = 200;
      function auditWritable(n) {
        let p = n;
        while (p && p.type !== "PAGE" && p.type !== "DOCUMENT") {
          if (p.locked) return false;
          if (p.type === "INSTANCE" || p.type === "COMPONENT" || p.type === "COMPONENT_SET") return false;
          p = p.parent;
        }
        return true;
      }
      function rgbToHex(c) {
        const h = (v) => Math.round(v * 255).toString(16).padStart(2, "0");
        return `#${h(c.r)}${h(c.g)}${h(c.b)}`.toUpperCase();
      }
      function paintKey(p) {
        const a = typeof p.opacity === "number" ? p.opacity : 1;
        return `${rgbToHex(p.color)}@${Math.round(a * 255).toString(16).padStart(2, "0").toUpperCase()}`;
      }
      function rgbaKey(c) {
        const a = typeof c.a === "number" ? c.a : 1;
        return `${rgbToHex(c)}@${Math.round(a * 255).toString(16).padStart(2, "0").toUpperCase()}`;
      }
      function auditRadiusOf(n) {
        const r = n.cornerRadius;
        if (typeof r === "number") return { value: r, uniform: true };
        const corners = ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"].map((k) => n[k]).filter((v) => typeof v === "number");
        if (!corners.length) return { value: 0, uniform: true };
        return { value: Math.max.apply(null, corners), uniform: false };
      }
      function auditIsPill(n, r) {
        const m = Math.min(n.width, n.height);
        if (m <= 1) return false;
        return r >= m / 2 - 0.5;
      }
      function wrapperIsPlain(f) {
        const a = f;
        if (typeof a.opacity === "number" && a.opacity < 0.999) return false;
        if (a.blendMode && a.blendMode !== "PASS_THROUGH") return false;
        if (Array.isArray(a.reactions) && a.reactions.length) return false;
        if (a.isMask) return false;
        if (typeof a.rotation === "number" && Math.abs(a.rotation) > 0.01) return false;
        if (a.layoutPositioning === "ABSOLUTE") return false;
        if (Array.isArray(a.fills) && a.fills.length) return false;
        if (Array.isArray(a.strokes) && a.strokes.length) return false;
        if (Array.isArray(a.effects) && a.effects.length) return false;
        if (a.paddingLeft || a.paddingRight || a.paddingTop || a.paddingBottom) return false;
        return true;
      }
      async function hexOfVariable(v) {
        const col = await figma.variables.getVariableCollectionByIdAsync(v.variableCollectionId);
        if (!col) return null;
        const val = v.valuesByMode[col.defaultModeId];
        if (!val || typeof val !== "object" || val.type === "VARIABLE_ALIAS" || !("r" in val)) return null;
        return rgbaKey(val);
      }
      async function stableKeyOfVariable(v) {
        const col = await figma.variables.getVariableCollectionByIdAsync(v.variableCollectionId);
        if (!col || !col.modes.length) return null;
        let key = null;
        for (const m of col.modes) {
          const val = v.valuesByMode[m.modeId];
          if (!val || typeof val !== "object" || val.type === "VARIABLE_ALIAS" || !("r" in val)) return null;
          const k = rgbaKey(val);
          if (key === null) key = k;
          else if (key !== k) return null;
        }
        return key;
      }
      async function buildTokenMap(roots) {
        const byHex = /* @__PURE__ */ new Map();
        const stableIds = /* @__PURE__ */ new Set();
        const nameById = /* @__PURE__ */ new Map();
        const localIds = /* @__PURE__ */ new Set();
        const seen = /* @__PURE__ */ new Set();
        let truncated = false;
        const addHex = (hex, id) => {
          const list = byHex.get(hex) || [];
          if (list.indexOf(id) < 0) list.push(id);
          byHex.set(hex, list);
        };
        for (const v of await figma.variables.getLocalVariablesAsync()) {
          localIds.add(v.id);
          nameById.set(v.id, v.name);
          seen.add(v.id);
        }
        try {
          let imported = 0;
          for (const col of await figma.teamLibrary.getAvailableLibraryVariableCollectionsAsync()) {
            const vars = await figma.teamLibrary.getVariablesInLibraryCollectionAsync(col.key);
            for (const lv of vars) {
              if (lv.resolvedType !== "COLOR") continue;
              if (imported >= LIBRARY_SCAN_LIMIT) {
                truncated = true;
                break;
              }
              imported++;
              try {
                const v = await figma.variables.importVariableByKeyAsync(lv.key);
                if (!v) continue;
                seen.add(v.id);
                nameById.set(v.id, v.name);
                const hex = await hexOfVariable(v);
                if (hex) addHex(hex, v.id);
                if (await stableKeyOfVariable(v)) stableIds.add(v.id);
              } catch (_e) {
              }
            }
            if (truncated) break;
          }
        } catch (_e) {
        }
        const remember = async (id) => {
          if (seen.has(id)) return;
          seen.add(id);
          const v = await figma.variables.getVariableByIdAsync(id);
          if (!v) return;
          nameById.set(id, v.name);
          const col = await figma.variables.getVariableCollectionByIdAsync(v.variableCollectionId);
          if (col && !col.remote) {
            localIds.add(id);
            return;
          }
          if (v.resolvedType !== "COLOR") return;
          const hex = await hexOfVariable(v);
          if (hex) addHex(hex, id);
          if (await stableKeyOfVariable(v)) stableIds.add(id);
        };
        const walkVars = async (n) => {
          const bv = n.boundVariables;
          if (bv) for (const val of Object.values(bv)) {
            for (const b of Array.isArray(val) ? val : [val]) if (b && b.id) await remember(b.id);
          }
          if ("children" in n) for (const c of n.children) await walkVars(c);
        };
        for (const r of roots) await walkVars(r);
        return { byHex, stableIds, nameById, localIds, libraryScanTruncated: truncated };
      }
      function paintBinding(p) {
        const bv = p.boundVariables;
        return bv && bv.color && bv.color.id ? String(bv.color.id) : null;
      }
      function newAuditCtx(roots) {
        const duplicateNames = /* @__PURE__ */ new Map();
        for (const r of roots) duplicateNames.set(r.name, (duplicateNames.get(r.name) || 0) + 1);
        return { duplicateNames, repeated: /* @__PURE__ */ new Map(), scale: /* @__PURE__ */ new Set(), free: /* @__PURE__ */ new Map(), styleRemote: /* @__PURE__ */ new Map(), words: /* @__PURE__ */ new Map() };
      }
      function suggestedName(n) {
        if (!("children" in n)) return null;
        const kids = n.children.filter((k) => k.visible !== false);
        const clean = (v) => v.replace(/\s+/g, " ").trim();
        const instances = kids.filter((k) => k.type === "INSTANCE");
        if (instances.length === 1) {
          const name = clean(instances[0].name);
          if (name && !GENERIC_NAME_RE.test(name)) return name;
        }
        const firstText = (from, depth) => {
          for (const k of from) {
            if (k.visible === false) continue;
            if (k.type === "TEXT") {
              const t = clean(k.characters || "");
              if (t) return t.length > 24 ? t.slice(0, 24).trim() + "\u2026" : t;
            }
            if (depth > 0 && "children" in k) {
              const deeper = firstText(k.children, depth - 1);
              if (deeper) return deeper;
            }
          }
          return null;
        };
        const text = firstText(kids, 3);
        if (text) return text;
        for (const k of kids) {
          if (k.type !== "VECTOR" && k.type !== "BOOLEAN_OPERATION" && k.type !== "COMPONENT") continue;
          const name = clean(k.name);
          if (name && !GENERIC_NAME_RE.test(name)) return name;
        }
        return null;
      }
      function relLum(c) {
        const ch = (v) => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        return 0.2126 * ch(c.r) + 0.7152 * ch(c.g) + 0.0722 * ch(c.b);
      }
      function contrastRatio(a, b) {
        const la = relLum(a), lb = relLum(b);
        return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
      }
      function boxOf(n) {
        return n.absoluteBoundingBox || null;
      }
      function covers(outer, inner) {
        return !!outer && !!inner && outer.x <= inner.x + 0.5 && outer.y <= inner.y + 0.5 && outer.x + outer.width >= inner.x + inner.width - 0.5 && outer.y + outer.height >= inner.y + inner.height - 0.5;
      }
      function opaqueFill(n) {
        const fills = n.fills;
        if (fills === figma.mixed) return "unknown";
        if (!Array.isArray(fills)) return null;
        const vis = fills.filter((p) => p.visible !== false && (p.opacity === void 0 || p.opacity > 0));
        if (!vis.length) return null;
        const top = vis[vis.length - 1];
        if (top.type !== "SOLID") return "unknown";
        const nodeOpacity = typeof n.opacity === "number" ? n.opacity : 1;
        if (top.opacity !== void 0 && top.opacity < 0.99 || nodeOpacity < 0.99) return "unknown";
        return top.color;
      }
      function backgroundUnder(text, root) {
        const tb = boxOf(text);
        let cur = text;
        for (let depth = 0; depth < 40; depth++) {
          const parent = cur.parent;
          if (!parent || !("children" in parent)) return null;
          const idx = parent.children.indexOf(cur);
          for (let i = idx - 1; i >= 0; i--) {
            const sib = parent.children[i];
            if (!sib.visible || !covers(boxOf(sib), tb)) continue;
            const f = opaqueFill(sib);
            if (f === "unknown") return null;
            if (f) return f;
          }
          const own = opaqueFill(parent);
          if (own === "unknown") return null;
          if (own && covers(boxOf(parent), tb)) return own;
          if (parent.id === root.id) return null;
          cur = parent;
        }
        return null;
      }
      function hexToRgb01(hex) {
        const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
        if (!m) return null;
        const n = parseInt(m[1], 16);
        return { r: (n >> 16 & 255) / 255, g: (n >> 8 & 255) / 255, b: (n & 255) / 255 };
      }
      function contrastFinding(n, root, tokens) {
        if (n.fills === figma.mixed || !Array.isArray(n.fills)) return null;
        const vis = n.fills.filter((p) => p.visible !== false);
        if (vis.length !== 1 || vis[0].type !== "SOLID") return null;
        const paint = vis[0];
        const alpha = (paint.opacity === void 0 ? 1 : paint.opacity) * (typeof n.opacity === "number" ? n.opacity : 1);
        if (alpha < 0.05) return null;
        const bg = backgroundUnder(n, root);
        if (!bg) return null;
        const fg = { r: paint.color.r * alpha + bg.r * (1 - alpha), g: paint.color.g * alpha + bg.g * (1 - alpha), b: paint.color.b * alpha + bg.b * (1 - alpha) };
        const size = n.fontSize === figma.mixed ? 0 : n.fontSize;
        const weight = n.fontWeight === figma.mixed ? 400 : n.fontWeight;
        if (!size) return null;
        const large = size >= 24 || size >= 18.66 && weight >= 700;
        const need = large ? 3 : 4.5;
        const ratio = contrastRatio(fg, bg);
        if (ratio >= need) return null;
        let best = null;
        tokens.byHex.forEach((ids, key) => {
          const c = hexToRgb01(key.split("@")[0]);
          if (!c || !/@FF$/i.test(key) || contrastRatio(c, bg) < need) return;
          const d = (c.r - paint.color.r) ** 2 + (c.g - paint.color.g) ** 2 + (c.b - paint.color.b) ** 2;
          if (!best || d < best.d) best = { name: tokens.nameById.get(ids[0]) || key, d };
        });
        const found = best;
        return {
          text: `\u041A\u043E\u043D\u0442\u0440\u0430\u0441\u0442 ${ratio.toFixed(1)}:1 \u0443 "${n.name}" (${Math.round(size)} px), \u043D\u0443\u0436\u043D\u043E ${need}:1.`,
          hint: found ? `\u0431\u043B\u0438\u0436\u0430\u0439\u0448\u0438\u0439 \u0442\u043E\u043A\u0435\u043D \u0441 \u043D\u0443\u0436\u043D\u044B\u043C \u043A\u043E\u043D\u0442\u0440\u0430\u0441\u0442\u043E\u043C: "${found.name}"` : void 0
        };
      }
      async function auditNode(root, tokens, ctx) {
        const out = [];
        const push = (rule, severity, text, n, hint, fix) => out.push({
          rule,
          title: AUDIT_TITLES[rule] || rule,
          severity,
          text,
          nodeId: n.id,
          nodeName: n.name,
          rootId: root.id,
          rootName: root.name,
          block: n.id === root.id ? "" : blockNameOf(n, root),
          hint,
          fix
        });
        const name = root.name || "";
        const rootBox = root.absoluteBoundingBox;
        const isScreen = root.height >= SCREEN_HEIGHT && root.width >= 300 && root.width <= BOARD_WIDTH;
        if (root.width > BOARD_WIDTH) {
          push("R01", "block", `${Math.round(root.width)}\xD7${Math.round(root.height)} \u2014 \u044D\u0442\u043E \u043F\u043E\u043B\u043E\u0442\u043D\u043E, \u0430 \u043D\u0435 \u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435 \u044D\u043A\u0440\u0430\u043D\u0430.`, root);
          return out;
        }
        if (!NODE_NAME_RE.test(name) || GENERIC_NAME_RE.test(name)) push("R02", "block", `"${name}" \u043D\u0435 \u043F\u043E \u0444\u043E\u0440\u043C\u0430\u0442\u0443 \xAB\u042D\u043A\u0440\u0430\u043D / \u0411\u043B\u043E\u043A / \u0421\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435 / \u0422\u0435\u043C\u0430\xBB.`, root);
        if ((ctx.duplicateNames.get(name) || 0) > 1) push("R02", "warn", `\u0418\u043C\u044F \u0432\u0441\u0442\u0440\u0435\u0447\u0430\u0435\u0442\u0441\u044F \u0432 \u0432\u044B\u0431\u043E\u0440\u043A\u0435 ${ctx.duplicateNames.get(name)} \u0440\u0430\u0437.`, root);
        if (!/\/\s*(Light|Dark)\s*$/.test(name)) push("R04", "warn", "\u0412 \u0438\u043C\u0435\u043D\u0438 \u043D\u0435\u0442 \u0442\u0435\u043C\u044B Light \u0438\u043B\u0438 Dark.", root);
        if (isScreen && Math.round(root.width) !== CANVAS_WIDTH) push("R05", "block", `\u0428\u0438\u0440\u0438\u043D\u0430 \u044D\u043A\u0440\u0430\u043D\u0430 ${Math.round(root.width)}, \u043A\u0430\u043D\u0432\u0430 \u043F\u0440\u043E\u0435\u043A\u0442\u0430 ${CANVAS_WIDTH}.`, root);
        else if (!isScreen && Math.round(root.width) >= 300 && (Math.round(root.width) < 484 || Math.round(root.width) > CANVAS_WIDTH)) push("R05", "block", `\u0428\u0438\u0440\u0438\u043D\u0430 \u0431\u043B\u043E\u043A\u0430 ${Math.round(root.width)} \u0432\u043D\u0435 \u0434\u0438\u0430\u043F\u0430\u0437\u043E\u043D\u0430 484\u2013${CANVAS_WIDTH}.`, root);
        if (root.height > SCROLL_HEIGHT && !SCROLL_RE.test(name)) push("R06", "warn", `\u0412\u044B\u0441\u043E\u0442\u0430 ${Math.round(root.height)} \u0431\u043E\u043B\u044C\u0448\u0435 \u044D\u043A\u0440\u0430\u043D\u0430, \u0441\u043B\u043E\u0432\u0430 \xAB\u0441\u043A\u0440\u043E\u043B\u043B\xBB \u0432 \u0438\u043C\u0435\u043D\u0438 \u043D\u0435\u0442.`, root);
        if (typeof root.opacity === "number" && root.opacity < 0.999) push("R07", "warn", `\u041F\u0440\u043E\u0437\u0440\u0430\u0447\u043D\u043E\u0441\u0442\u044C \u0444\u0440\u0435\u0439\u043C\u0430 ${Math.round(root.opacity * 100)} %.`, root);
        let hasStateWidgets = false, hasStateText = false, hasTopSystem = false, hasBottomSystem = false;
        const freeHere = { root, spacing: [], radius: [] };
        const visit = async (n, insideInstance) => {
          const ln = (n.name || "").toLowerCase();
          let systemZone = false;
          if (n !== root && SYSTEM_LAYER_NAMES.some((s) => ln.indexOf(s) >= 0)) {
            systemZone = true;
            const nb = n.absoluteBoundingBox;
            if (rootBox && nb) {
              if (nb.y - rootBox.y < 100) hasTopSystem = true;
              if (rootBox.y + rootBox.height - (nb.y + nb.height) < 40) hasBottomSystem = true;
            }
          }
          if (n !== root && n.visible === false) {
            if (!insideInstance) push("R16", "warn", `\u0421\u043B\u043E\u0439 "${n.name}" \u0441\u043D\u044F\u0442 \u0433\u043B\u0430\u0437\u043E\u043C.`, n);
            return;
          }
          if (n.type === "TEXT" && !insideInstance) {
            const c = contrastFinding(n, root, tokens);
            if (c) push("B07", "warn", c.text, n, c.hint);
          }
          const paintGroups = [
            { target: "fills", list: n.fills, styleId: n.fillStyleId },
            { target: "strokes", list: n.strokes, styleId: n.strokeStyleId }
          ];
          if (!insideInstance || n.type === "INSTANCE") {
            const mixedText = n.type === "TEXT" && n.textStyleId === figma.mixed;
            const canWrite = auditWritable(n);
            const writable = canWrite && !mixedText;
            for (const g of paintGroups) {
              if (!Array.isArray(g.list)) continue;
              if (g.styleId && g.styleId !== figma.mixed) continue;
              const iconish = n.type === "VECTOR" || n.type === "BOOLEAN_OPERATION";
              g.list.forEach((p, i) => {
                if (p.visible === false) return;
                if (p.type.indexOf("GRADIENT") === 0) {
                  const stops = p.gradientStops || [];
                  const free = stops.filter((st) => !(st.boundVariables && st.boundVariables.color));
                  if (free.length) {
                    const where = g.target === "fills" ? "\u0417\u0430\u043B\u0438\u0432\u043A\u0430" : "\u041E\u0431\u0432\u043E\u0434\u043A\u0430";
                    push("B04", "warn", `${where}-\u0433\u0440\u0430\u0434\u0438\u0435\u043D\u0442 \u0443 "${n.name}": ${free.length} \u0438\u0437 ${stops.length} \u0441\u0442\u043E\u043F\u043E\u0432 \u0431\u0435\u0437 \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u043E\u0439.`, n);
                  }
                  return;
                }
                if (p.type !== "SOLID") return;
                const boundId = paintBinding(p);
                if (!boundId && iconish) {
                  const key = paintKey(p);
                  const ids = tokens.byHex.get(key) || [];
                  push(
                    "B05",
                    "warn",
                    `\u0426\u0432\u0435\u0442 ${key.split("@")[0]} \u0443 \u0438\u043A\u043E\u043D\u043A\u0438 "${n.name}" \u0431\u0435\u0437 \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u043E\u0439.`,
                    n,
                    ids.length === 1 ? `\u043F\u043E\u0434\u0445\u043E\u0434\u0438\u0442 \u0442\u043E\u043A\u0435\u043D "${tokens.nameById.get(ids[0])}"` : void 0
                  );
                  return;
                }
                if (iconish) return;
                if (!boundId) {
                  const key = paintKey(p);
                  const ids = tokens.byHex.get(key) || [];
                  const safe = ids.filter((id) => tokens.stableIds.has(id));
                  const only = ids.length === 1 ? ids[0] : null;
                  const where = g.target === "fills" ? "\u0417\u0430\u043B\u0438\u0432\u043A\u0430" : "\u041E\u0431\u0432\u043E\u0434\u043A\u0430";
                  const canBind = only && safe.length === 1 && safe[0] === only && writable;
                  push(
                    "R08",
                    "block",
                    `${where} ${key.split("@")[0]} \u0443 "${n.name}" \u0431\u0435\u0437 \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u043E\u0439.`,
                    n,
                    canBind ? `\u043F\u043E\u0434\u0445\u043E\u0434\u0438\u0442 \u0442\u043E\u043A\u0435\u043D "${tokens.nameById.get(only)}" \u2014 \u0447\u0438\u043D\u0438\u0442\u0441\u044F \u043A\u043D\u043E\u043F\u043A\u043E\u0439 Fix` : only ? `\u0442\u043E\u043A\u0435\u043D "${tokens.nameById.get(only)}" \u0442\u043E\u0433\u043E \u0436\u0435 \u0446\u0432\u0435\u0442\u0430, \u043D\u043E \u043F\u0440\u0438\u0432\u044F\u0437\u0430\u0442\u044C \u043D\u0443\u0436\u043D\u043E \u0432\u0440\u0443\u0447\u043D\u0443\u044E${writable ? ": \u0446\u0432\u0435\u0442 \u0437\u0430\u0432\u0438\u0441\u0438\u0442 \u043E\u0442 \u0440\u0435\u0436\u0438\u043C\u0430" : mixedText ? ": \u0442\u0435\u043A\u0441\u0442 \u0440\u0430\u0437\u043C\u0435\u0447\u0435\u043D \u043A\u0443\u0441\u043A\u0430\u043C\u0438, \u0437\u0430\u043F\u0438\u0441\u044C \u0441\u0442\u0451\u0440\u043B\u0430 \u0431\u044B \u0440\u0430\u0441\u043A\u0440\u0430\u0441\u043A\u0443" : ": \u0441\u043B\u043E\u0439 \u0437\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D \u0438\u043B\u0438 \u043B\u0435\u0436\u0438\u0442 \u0432\u043D\u0443\u0442\u0440\u0438 \u043A\u043E\u043C\u043F\u043E\u043D\u0435\u043D\u0442\u0430"}` : ids.length > 1 ? `${ids.length} \u0442\u043E\u043A\u0435\u043D\u043E\u0432 \u0431\u0438\u0431\u043B\u0438\u043E\u0442\u0435\u043A\u0438 \u0441 \u0442\u0430\u043A\u0438\u043C \u0446\u0432\u0435\u0442\u043E\u043C \u2014 \u0432\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0432\u0440\u0443\u0447\u043D\u0443\u044E` : void 0,
                    canBind ? { kind: "bindPaint", target: g.target, index: i, key, variableId: only } : void 0
                  );
                } else if (tokens.localIds.has(boundId)) {
                  push("R10", "warn", `\u041F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u0430\u044F "${tokens.nameById.get(boundId) || boundId}" \u0443 "${n.name}" \u0437\u0430\u0432\u0435\u0434\u0435\u043D\u0430 \u0432 \u0444\u0430\u0439\u043B\u0435, \u0430 \u043D\u0435 \u0432 \u0431\u0438\u0431\u043B\u0438\u043E\u0442\u0435\u043A\u0435.`, n);
                }
              });
            }
            const effects = n.effects;
            if (Array.isArray(effects) && !n.effectStyleId) {
              let freeFx = 0;
              for (const fx of effects) {
                if (!fx || fx.visible === false || !("color" in fx)) continue;
                const bv2 = fx.boundVariables;
                if (!(bv2 && bv2.color)) freeFx++;
              }
              if (freeFx) push("B06", "warn", `\u0423 "${n.name}" ${freeFx === 1 ? "\u0446\u0432\u0435\u0442 \u044D\u0444\u0444\u0435\u043A\u0442\u0430 \u0437\u0430\u0434\u0430\u043D" : freeFx + " \u0446\u0432\u0435\u0442\u0430 \u044D\u0444\u0444\u0435\u043A\u0442\u043E\u0432 \u0437\u0430\u0434\u0430\u043D\u044B"} \u0432\u0440\u0443\u0447\u043D\u0443\u044E.`, n);
            }
            for (const sk of ["fillStyleId", "strokeStyleId", "effectStyleId", "textStyleId", "gridStyleId"]) {
              const sid = n[sk];
              if (!sid || typeof sid !== "string") continue;
              let meta = ctx.styleRemote.get(sid);
              if (!meta) {
                try {
                  const st = await figma.getStyleByIdAsync(sid);
                  meta = { remote: st ? st.remote !== false : true, name: st ? st.name : sid };
                } catch (_e) {
                  meta = { remote: true, name: sid };
                }
                ctx.styleRemote.set(sid, meta);
              }
              if (!meta.remote) push("R10", "warn", `\u0421\u0442\u0438\u043B\u044C "${meta.name}" \u0443 "${n.name}" \u0437\u0430\u0432\u0435\u0434\u0451\u043D \u0432 \u0444\u0430\u0439\u043B\u0435, \u0430 \u043D\u0435 \u0432 \u0431\u0438\u0431\u043B\u0438\u043E\u0442\u0435\u043A\u0435.`, n);
            }
            const bvAll = n.boundVariables || {};
            const localSeen = {};
            const paintsJudged = n.type !== "VECTOR" && n.type !== "BOOLEAN_OPERATION";
            for (const k of Object.keys(bvAll)) {
              if (paintsJudged && (k === "fills" || k === "strokes")) continue;
              const v = bvAll[k];
              for (const one of Array.isArray(v) ? v : [v]) {
                const id = one && one.id ? String(one.id) : "";
                if (!id || !tokens.localIds.has(id) || localSeen[id]) continue;
                localSeen[id] = true;
                push("R10", "warn", `\u041F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u0430\u044F "${tokens.nameById.get(id) || id}" \u0443 "${n.name}" \u0437\u0430\u0432\u0435\u0434\u0435\u043D\u0430 \u0432 \u0444\u0430\u0439\u043B\u0435, \u0430 \u043D\u0435 \u0432 \u0431\u0438\u0431\u043B\u0438\u043E\u0442\u0435\u043A\u0435.`, n);
              }
            }
            if (n.type === "TEXT") {
              const styleId = n.textStyleId;
              const bv = n.boundVariables || {};
              if (styleId === figma.mixed) {
                push("R09", "warn", `\u0422\u0435\u043A\u0441\u0442 "${n.characters.slice(0, 24)}" \u0440\u0430\u0437\u043C\u0435\u0447\u0435\u043D \u043A\u0443\u0441\u043A\u0430\u043C\u0438 \u2014 \u0447\u0430\u0441\u0442\u044C \u0431\u0435\u0437 \u0441\u0442\u0438\u043B\u044F \u0431\u0438\u0431\u043B\u0438\u043E\u0442\u0435\u043A\u0438.`, n);
              } else if (!styleId && !bv.fontSize && !bv.fontFamily) {
                push("R09", "block", `\u0422\u0435\u043A\u0441\u0442 "${n.characters.slice(0, 24)}" \u0431\u0435\u0437 \u0442\u0435\u043A\u0441\u0442\u043E\u0432\u043E\u0433\u043E \u0441\u0442\u0438\u043B\u044F \u0431\u0438\u0431\u043B\u0438\u043E\u0442\u0435\u043A\u0438.`, n);
              }
            }
          }
          if (n.type === "TEXT") {
            const t = (n.characters || "").trim();
            if (PLACEHOLDER_TEXTS.has(t.toLowerCase())) push("R15", "block", `\u0417\u0430\u0433\u043B\u0443\u0448\u043A\u0430 "${t}".`, n);
            if (STATE_HINT_RE.test(t)) hasStateText = true;
            const typo = [];
            if (MIXED_ALPHABET_RE.test(t)) typo.push("\u0431\u0443\u043A\u0432\u0430 \u0438\u0437 \u0447\u0443\u0436\u043E\u0433\u043E \u0430\u043B\u0444\u0430\u0432\u0438\u0442\u0430");
            if (DOUBLE_SPACE_RE.test(t)) typo.push("\u0434\u0432\u043E\u0439\u043D\u043E\u0439 \u043F\u0440\u043E\u0431\u0435\u043B");
            if (SPACE_BEFORE_PUNCT_RE.test(t)) typo.push("\u043F\u0440\u043E\u0431\u0435\u043B \u043F\u0435\u0440\u0435\u0434 \u0437\u043D\u0430\u043A\u043E\u043C");
            if (typo.length) push("B01", "warn", `"${t.slice(0, 40)}" \u2014 ${typo.join(", ")}.`, n);
            for (const w of t.split(WORD_SPLIT_RE)) {
              if (w.length < 4 || w === w.toUpperCase()) continue;
              if (MIXED_ALPHABET_RE.test(w)) continue;
              const slot = ctx.words.get(w);
              if (slot) slot.count++;
              else ctx.words.set(w, { count: 1, node: n, root });
            }
            if (LONG_DASH_RE.test(t) && (t.length <= SHORT_TEXT_LIMIT || TIGHT_DASH_RE.test(t))) {
              push("B02", "hint", `"${t.slice(0, 40)}"${TIGHT_DASH_RE.test(t) ? " \u2014 \u0442\u0438\u0440\u0435 \u0431\u0435\u0437 \u043F\u0440\u043E\u0431\u0435\u043B\u043E\u0432" : ""}.`, n);
            }
          }
          if (n.type === "INSTANCE" && STATE_WIDGET_RE.test(n.name || "")) hasStateWidgets = true;
          const ownBox = n.absoluteBoundingBox;
          if (n !== root && rootBox && ownBox && typeof n.opacity === "number" && n.opacity < 0.999 && ownBox.width >= rootBox.width - 1 && ownBox.height >= rootBox.height * 0.75) {
            push("R07", "warn", `\u041F\u043E\u043B\u043D\u043E\u044D\u043A\u0440\u0430\u043D\u043D\u044B\u0439 \u043F\u043E\u043B\u0443\u043F\u0440\u043E\u0437\u0440\u0430\u0447\u043D\u044B\u0439 \u0441\u043B\u043E\u0439 "${n.name}" (${Math.round(n.opacity * 100)} %).`, n);
          }
          if (n !== root && !insideInstance && n.type !== "INSTANCE" && n.type !== "TEXT" && INTERACTIVE_RE.test(n.name || "")) {
            push("R17", "warn", `"${n.name}" \u043F\u043E\u0445\u043E\u0436 \u043D\u0430 \u0438\u043D\u0442\u0435\u0440\u0430\u043A\u0442\u0438\u0432, \u043D\u043E \u0441\u043E\u0431\u0440\u0430\u043D \u043D\u0435 \u0438\u043D\u0441\u0442\u0430\u043D\u0441\u043E\u043C \u043A\u043E\u043C\u043F\u043E\u043D\u0435\u043D\u0442\u0430.`, n);
          }
          if (!insideInstance) {
            const fills = n.fills;
            if (Array.isArray(fills) && fills.some((f) => f.type === "IMAGE" && f.visible !== false) && !IMAGE_MARKED_RE.test(n.name || "")) {
              push("R21", "warn", `\u0420\u0430\u0441\u0442\u0440\u043E\u0432\u0430\u044F \u0437\u0430\u043B\u0438\u0432\u043A\u0430 \u0443 "${n.name}" \u0431\u0435\u0437 \u043F\u043E\u043C\u0435\u0442\u043A\u0438 \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u043E\u0439 \u043E\u0431\u043B\u0430\u0441\u0442\u0438.`, n);
            }
            const bv = n.boundVariables || {};
            const lm = n.layoutMode;
            const laidOut = lm === "HORIZONTAL" || lm === "VERTICAL";
            if (laidOut) for (const k of SPACING_FIELDS) {
              const v = n[k];
              if (typeof v !== "number" || v === 0) continue;
              if (bv[k]) ctx.scale.add(v);
              else freeHere.spacing.push(v);
            }
            const rad = n.cornerRadius;
            if (typeof rad === "number" && rad !== 0 && !RADIUS_FIELDS.some((k) => bv[k])) freeHere.radius.push(rad);
          }
          if (!insideInstance && "children" in n) {
            const kids = n.children;
            const hasText = kids.some((c) => c.type === "TEXT");
            const layout = n.layoutMode;
            if (n !== root && (n.type === "FRAME" || n.type === "GROUP") && kids.length >= 2 && hasText && (!layout || layout === "NONE")) {
              push("R12", "warn", `"${n.name}" \u0441 \u0442\u0435\u043A\u0441\u0442\u043E\u043C \u0432\u043D\u0443\u0442\u0440\u0438 \u0431\u0435\u0437 auto layout.`, n);
            }
            if (n !== root && GENERIC_NAME_RE.test(n.name || "") && (n.type === "INSTANCE" || hasText)) {
              const better = n.type === "INSTANCE" ? null : suggestedName(n);
              const canRename = !!better && auditWritable(n);
              push(
                "R19",
                "warn",
                `"${n.name}" \u2014 \u0438\u043C\u044F \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E.`,
                n,
                canRename ? `\u043F\u0440\u0435\u0434\u043B\u0430\u0433\u0430\u0435\u0442\u0441\u044F "${better}" \u2014 \u043F\u0435\u0440\u0435\u0438\u043C\u0435\u043D\u0443\u0435\u0442 \u043A\u043D\u043E\u043F\u043A\u0430 Fix` : better ? `\u043F\u043E\u0434\u0445\u043E\u0434\u0438\u0442 "${better}", \u043D\u043E \u0441\u043B\u043E\u0439 \u0437\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D \u0438\u043B\u0438 \u043B\u0435\u0436\u0438\u0442 \u0432\u043D\u0443\u0442\u0440\u0438 \u043A\u043E\u043C\u043F\u043E\u043D\u0435\u043D\u0442\u0430` : "\u043F\u043E \u0441\u043E\u0434\u0435\u0440\u0436\u0438\u043C\u043E\u043C\u0443 \u0438\u043C\u044F \u043D\u0435 \u0432\u044B\u0432\u0435\u0441\u0442\u0438 \u2014 \u043D\u0430\u0437\u043E\u0432\u0438\u0442\u0435 \u0432\u0440\u0443\u0447\u043D\u0443\u044E",
                canRename ? { kind: "rename", name: better } : void 0
              );
            }
            if (n !== root && (n.type === "FRAME" || n.type === "GROUP") && kids.length >= 2 && n.width >= 40) {
              const sig = `${n.name}|${Math.round(n.width)}\xD7${Math.round(n.height)}|${kids.length}`;
              const slot = ctx.repeated.get(sig) || { count: 0, samples: [] };
              slot.count++;
              if (slot.samples.length < 20) slot.samples.push({ node: n, root });
              ctx.repeated.set(sig, slot);
            }
            if (n !== root && kids.length === 1 && (n.type === "FRAME" || n.type === "GROUP") && wrapperIsPlain(n)) {
              const k = kids[0];
              if (Math.abs(k.width - n.width) < 2 && Math.abs(k.height - n.height) < 2) {
                const clips = !!n.clipsContent;
                push("R28", "hint", `"${n.name}" \u0434\u0435\u0440\u0436\u0438\u0442 \u0442\u043E\u043B\u044C\u043A\u043E "${k.name}" \u0442\u043E\u0433\u043E \u0436\u0435 \u0440\u0430\u0437\u043C\u0435\u0440\u0430${clips ? ", \u043D\u043E \u043E\u0431\u0440\u0435\u0437\u0430\u0435\u0442 \u0441\u043E\u0434\u0435\u0440\u0436\u0438\u043C\u043E\u0435" : ""}.`, n);
              }
            }
            const outer = auditRadiusOf(n);
            if (outer.value && outer.uniform && n.type !== "GROUP" && !auditIsPill(n, outer.value)) {
              for (const k of kids) {
                if (k.visible === false) continue;
                const inner = auditRadiusOf(k);
                if (!inner.value || auditIsPill(k, inner.value)) continue;
                if (inner.value > outer.value + 0.5) {
                  push("R31", "hint", `\u0423 "${k.name}" \u0440\u0430\u0434\u0438\u0443\u0441 ${inner.value} \u0431\u043E\u043B\u044C\u0448\u0435 \u0432\u043D\u0435\u0448\u043D\u0435\u0433\u043E ${outer.value}.`, k);
                  continue;
                }
                const gl = k.x, gr = n.width - (k.x + k.width), gt = k.y, gb = n.height - (k.y + k.height);
                const even = Math.abs(gl - gr) < 1.5 && Math.abs(gt - gb) < 1.5 && Math.abs(gl - gt) < 1.5;
                if (!even || gl <= 0.5 || gl >= outer.value) continue;
                const expected = Math.round(outer.value - gl);
                if (Math.abs(inner.value - expected) <= 2) continue;
                const radiusBound = RADIUS_FIELDS.some((f) => (k.boundVariables || {})[f]);
                const canSet = inner.uniform && !radiusBound && auditWritable(k);
                push(
                  "R31",
                  "hint",
                  `"${k.name}" R${inner.value} \u0432\u043D\u0443\u0442\u0440\u0438 R${outer.value} \u0441 \u043E\u0442\u0441\u0442\u0443\u043F\u043E\u043C ${Math.round(gl)}: \u043E\u0436\u0438\u0434\u0430\u043B\u043E\u0441\u044C ${expected}.`,
                  k,
                  canSet ? "\u0447\u0438\u043D\u0438\u0442\u0441\u044F \u043A\u043D\u043E\u043F\u043A\u043E\u0439 Radius" : radiusBound ? "\u0440\u0430\u0434\u0438\u0443\u0441 \u043F\u0440\u0438\u0445\u043E\u0434\u0438\u0442 \u0438\u0437 \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u043E\u0439 \u2014 \u043C\u0435\u043D\u044F\u0442\u044C \u043D\u0443\u0436\u043D\u043E \u0442\u043E\u043A\u0435\u043D, \u0430 \u043D\u0435 \u0441\u043B\u043E\u0439" : !inner.uniform ? "\u0443\u0433\u043B\u044B \u0440\u0430\u0437\u043D\u044B\u0435, \u043F\u043E\u043F\u0440\u0430\u0432\u044C\u0442\u0435 \u0432\u0440\u0443\u0447\u043D\u0443\u044E" : "\u0437\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D \u0438\u043B\u0438 \u0432\u043D\u0443\u0442\u0440\u0438 \u043A\u043E\u043C\u043F\u043E\u043D\u0435\u043D\u0442\u0430 \u2014 \u043F\u043E\u043F\u0440\u0430\u0432\u044C\u0442\u0435 \u0432\u0440\u0443\u0447\u043D\u0443\u044E",
                  canSet ? { kind: "radius", value: expected } : void 0
                );
              }
            }
          }
          if (!systemZone && "children" in n) for (const c of n.children) await visit(c, insideInstance || n.type === "INSTANCE");
        };
        await visit(root, false);
        if (isScreen && !hasTopSystem) push("R20", "warn", "\u0421\u0432\u0435\u0440\u0445\u0443 \u043D\u0435\u0442 \u0441\u043B\u043E\u044F Notch \u0438\u043B\u0438 Status bar.", root);
        if (isScreen && !hasBottomSystem) push("R20", "warn", "\u0421\u043D\u0438\u0437\u0443 \u043D\u0435\u0442 \u0441\u043B\u043E\u044F Home indicator.", root);
        const segs = name.split("/").map((x) => x.trim()).filter(Boolean);
        const stateSeg = NODE_NAME_RE.test(name) && segs.length >= 3 ? segs[segs.length - 2] : null;
        if ((hasStateWidgets || hasStateText) && stateSeg && stateSeg.split(/\s+/).filter(Boolean).length < 2) {
          push("R03", "warn", `\u0415\u0441\u0442\u044C \u043F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0430\u0442\u0435\u043B\u0438, \u0437\u0430\u043C\u043A\u0438 \u0438\u043B\u0438 \u0442\u0435\u043A\u0441\u0442\u044B \u043F\u0440\u043E \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E\u0441\u0442\u044C, \u0430 \u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435 \u043E\u043F\u0438\u0441\u0430\u043D\u043E \u043E\u0434\u043D\u0438\u043C \u0441\u043B\u043E\u0432\u043E\u043C: "${stateSeg}".`, root);
        }
        if (freeHere.spacing.length || freeHere.radius.length) ctx.free.set(root.id, freeHere);
        return out;
      }
      function auditRoots() {
        const sel = [...figma.currentPage.selection];
        const roots = [];
        const frameish = (n) => n.type === "FRAME" || n.type === "COMPONENT" || n.type === "COMPONENT_SET" || n.type === "INSTANCE";
        const take = (n) => {
          if (n.type === "SECTION") {
            fromSection(n);
            return;
          }
          if (!frameish(n)) return;
          if (n.width > BOARD_WIDTH && "children" in n) {
            const kids = n.children.filter((c) => frameish(c) || c.type === "SECTION");
            if (kids.length) {
              for (const c of kids) take(c);
              return;
            }
          }
          roots.push(n);
        };
        const fromSection = (sec) => {
          for (const c of sec.children) take(c);
        };
        if (sel.length) for (const n of sel) take(n);
        else for (const n of figma.currentPage.children) take(n);
        return roots;
      }
      async function collectFindings(roots, reuse) {
        const tokens = reuse || await buildTokenMap(roots);
        const ctx = newAuditCtx(roots);
        const findings = [];
        for (const r of roots) findings.push(...await auditNode(r, tokens, ctx));
        const late = (rule, severity, text, n, root) => findings.push({ rule, title: AUDIT_TITLES[rule] || rule, severity, text, nodeId: n.id, nodeName: n.name, rootId: root.id, rootName: root.name });
        for (const slot of ctx.repeated.values()) {
          if (slot.count < REPEAT_THRESHOLD) continue;
          for (const s of slot.samples) late("R29", "hint", `"${s.node.name}" \u0441\u043E\u0431\u0440\u0430\u043D \u0440\u0443\u043A\u0430\u043C\u0438 \u0438 \u043F\u043E\u0432\u0442\u043E\u0440\u044F\u0435\u0442\u0441\u044F ${slot.count} \u0440\u0430\u0437.`, s.node, s.root);
        }
        for (const f of ctx.free.values()) {
          const known = f.spacing.filter((v) => ctx.scale.has(v));
          const off = f.spacing.filter((v) => !ctx.scale.has(v));
          const top = (arr) => {
            const uniq = Array.from(new Set(arr));
            uniq.sort((a, b) => arr.filter((x) => x === b).length - arr.filter((x) => x === a).length);
            return uniq.slice(0, 5).map((v) => `${v}px`).join(", ");
          };
          const parts = [];
          if (known.length) parts.push(`${known.length} \u2014 \u0442\u043E\u043A\u0435\u043D \u0442\u0430\u043A\u043E\u0439 \u0432\u0435\u043B\u0438\u0447\u0438\u043D\u044B \u0432 \u0432\u044B\u0431\u043E\u0440\u043A\u0435 \u0443\u0436\u0435 \u0435\u0441\u0442\u044C, \u043E\u0441\u0442\u0430\u043B\u043E\u0441\u044C \u043F\u0440\u0438\u0432\u044F\u0437\u0430\u0442\u044C: ${top(known)}`);
          if (off.length) parts.push(`${off.length} \u2014 \u0432\u0435\u043B\u0438\u0447\u0438\u043D\u044B \u0432\u043D\u0435 \u0448\u043A\u0430\u043B\u044B: ${top(off)}`);
          if (f.radius.length) parts.push(`${f.radius.length} \u2014 \u0440\u0430\u0434\u0438\u0443\u0441\u044B \u0431\u0435\u0437 \u0442\u043E\u043A\u0435\u043D\u0430: ${top(f.radius)}`);
          if (parts.length) late("R30", "hint", "   \u2022 " + parts.join("\n   \u2022 "), f.root, f.root);
        }
        if (roots.length > 1 && !roots.some((r) => NEGATIVE_STATE_RE.test(r.name || ""))) {
          late("R23", "hint", `\u0421\u0440\u0435\u0434\u0438 ${roots.length} \u0443\u0437\u043B\u043E\u0432 \u043D\u0435\u0442 \u0438\u043C\u0451\u043D \u0432\u0440\u043E\u0434\u0435 \xAB\u041E\u0448\u0438\u0431\u043A\u0430\xBB, \xAB\u041F\u0443\u0441\u0442\u043E\xBB, \xAB\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430\xBB, \xAB\u0422\u043E\u0441\u0442\xBB, \xAB\u0417\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D\xBB.`, roots[0], roots[0]);
        }
        const rank = { block: 0, warn: 1, hint: 2 };
        findings.sort((a, b) => rank[a.severity] - rank[b.severity]);
        return { findings, tokens, ctx };
      }
      var AUDIT_SELECT_LIMIT = 300;
      function auditOnCurrentPage(n) {
        let p = n;
        while (p) {
          if (p.type === "PAGE") return p.id === figma.currentPage.id;
          p = p.parent;
        }
        return false;
      }
      var COMMENT_LIMIT = 150;
      var COMMENT_LAYER_LIMIT = 8;
      var COMMENT_STEP = 44;
      var COMMENT_INSET = 16;
      var COMMENT_NUDGE = 8;
      var DIGEST_LAYER_LIMIT = 6;
      var DIGEST_RULES = ["R16", "R17", "R28", "R29", "R30", "R31"];
      var SEV_MARK = { block: "\u26D4", warn: "\u26A0\uFE0F", hint: "\u25CB" };
      function cleanToken(raw) {
        let out = "";
        const s = typeof raw === "string" ? raw : "";
        for (let i = 0; i < s.length; i++) {
          const c = s.charCodeAt(i);
          if (c >= 33 && c <= 126) out += s[i];
        }
        return out;
      }
      async function auditToken() {
        try {
          return cleanToken(await figma.clientStorage.getAsync("figmaToken"));
        } catch (_e) {
          return "";
        }
      }
      function blockNameOf(n, root) {
        const rb = root.absoluteBoundingBox;
        let p = n.parent;
        let fallback = "";
        while (p && p.id !== root.id && p.type !== "PAGE" && p.type !== "DOCUMENT") {
          const name = p.name || "";
          const pb = p.absoluteBoundingBox;
          const smaller = !rb || !pb || pb.height < rb.height * 0.8 || pb.width < rb.width * 0.8;
          if (name && smaller) {
            if (!fallback) fallback = name;
            if (!GENERIC_NAME_RE.test(name)) return name;
          }
          p = p.parent;
        }
        return fallback;
      }
      function commentMarker(rule, nodeId, block) {
        const tag = block ? "@" + block.replace(/[\]\n\r]/g, " ").trim().slice(0, 40) : "";
        return "[booster:" + rule + tag + ":" + nodeId + "]";
      }
      function commentText(group) {
        const f = group[0];
        const mixed = group.some((g) => g.severity !== f.severity);
        const count = {};
        const order = [];
        for (const g of group) {
          const line = (mixed ? SEV_MARK[g.severity] + " " : "") + g.text + (g.hint ? " \u2014 " + g.hint : "");
          if (!count[line]) {
            count[line] = 0;
            order.push(line);
          }
          count[line]++;
        }
        const uniq = order.map((line) => line + (count[line] > 1 ? " \xD7" + count[line] : ""));
        const lines = [SEV_MARK[f.severity] + " " + (AUDIT_TITLES[f.rule] || f.rule).toUpperCase()];
        const block = f.block && group.every((g) => g.block === f.block) ? f.block : "";
        if (block) lines.push("\u0431\u043B\u043E\u043A \xAB" + block + "\xBB");
        const what = AUDIT_WHAT[f.rule];
        if (what) {
          lines.push("");
          lines.push(what);
        }
        if (uniq.length === 1 && f.nodeId === f.rootId) {
          lines.push("");
          lines.push(uniq[0]);
        } else {
          lines.push("");
          lines.push(group.length > 1 ? "\u0421\u043B\u043E\u0438 \u2014 " + group.length + ":" : "\u0421\u043B\u043E\u0438:");
          for (const line of uniq.slice(0, COMMENT_LAYER_LIMIT)) lines.push("   \u2022 " + line);
          if (uniq.length > COMMENT_LAYER_LIMIT) lines.push("   \u2022 \u2026\u0435\u0449\u0451 " + (uniq.length - COMMENT_LAYER_LIMIT));
        }
        const hint = AUDIT_HINTS[f.rule];
        if (hint) {
          lines.push("");
          lines.push("\u0420\u0435\u043A\u043E\u043C\u0435\u043D\u0434\u0430\u0446\u0438\u044F: " + hint);
        }
        return lines.join("\n");
      }
      function anchorOnRoot(rootId, offset) {
        return { node_id: rootId, node_offset: { x: Math.round(offset.x), y: Math.round(offset.y) } };
      }
      function offsetInRoot(node, root) {
        const nb = node.absoluteBoundingBox;
        const rb = root.absoluteBoundingBox;
        if (!nb || !rb) return null;
        return {
          x: Math.max(0, Math.min(nb.x - rb.x + COMMENT_NUDGE, rb.width)),
          y: Math.max(0, Math.min(nb.y - rb.y + COMMENT_NUDGE, rb.height))
        };
      }
      function digestText(groups, order) {
        const out = ["\u{1F4CB} \u0421\u0411\u041E\u0420\u041A\u0410 \u041C\u0410\u041A\u0415\u0422\u0410", "\u0417\u0430\u043C\u0435\u0447\u0430\u043D\u0438\u044F \u0441\u043E\u0431\u0440\u0430\u043D\u044B \u0432 \u043E\u0434\u0438\u043D \u043A\u043E\u043C\u043C\u0435\u043D\u0442\u0430\u0440\u0438\u0439, \u043F\u043E \u043A\u0430\u0436\u0434\u043E\u043C\u0443 \u043C\u0435\u0441\u0442\u0443 \u043E\u0442\u0434\u0435\u043B\u044C\u043D\u044B\u0439 \u043D\u0435 \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F."];
        for (const rule of order) {
          const group = groups[rule];
          const seen = {};
          const lines = [];
          for (const g of group) {
            const line = g.text + (g.hint ? " \u2014 " + g.hint : "");
            if (seen[line]) continue;
            seen[line] = true;
            lines.push(line);
          }
          const head = "\u25B8 " + (AUDIT_TITLES[rule] || rule) + (lines.length > 1 ? " \u2014 " + lines.length : "");
          const shown = lines.slice(0, DIGEST_LAYER_LIMIT).map((x) => "   \u2022 " + x);
          if (lines.length > DIGEST_LAYER_LIMIT) shown.push("   \u2022 \u2026\u0435\u0449\u0451 " + (lines.length - DIGEST_LAYER_LIMIT));
          out.push("");
          out.push(head);
          for (const line of shown) out.push(line);
          const hint = AUDIT_HINTS[rule];
          if (hint) out.push("   \u0420\u0435\u043A\u043E\u043C\u0435\u043D\u0434\u0430\u0446\u0438\u044F: " + hint);
        }
        return out.join("\n");
      }
      async function requestAuditComments(findings) {
        if (!findings.length) return "";
        const token = await auditToken();
        if (!token) return "no comments \u2014 add a Figma token in Settings";
        if (token.length < 20) return "no comments \u2014 saved token is only " + token.length + " characters, paste it again in Settings";
        const key = figma.fileKey;
        if (!key) return "no comments \u2014 reimport the plugin from manifest";
        const roots = {};
        const byRoot = [];
        const digest = {};
        const pinned = {};
        for (const f of findings) {
          if (!roots[f.rootId]) {
            const r = await figma.getNodeByIdAsync(f.rootId);
            if (!r || r.removed || !("type" in r)) continue;
            roots[f.rootId] = r;
            byRoot.push(f.rootId);
            digest[f.rootId] = { order: [], groups: {} };
            pinned[f.rootId] = { order: [], groups: {} };
          } else if (!roots[f.rootId]) continue;
          if (DIGEST_RULES.indexOf(f.rule) >= 0) {
            const d = digest[f.rootId];
            if (!d.groups[f.rule]) {
              d.groups[f.rule] = [];
              d.order.push(f.rule);
            }
            d.groups[f.rule].push(f);
            continue;
          }
          const key2 = f.rule + "|" + (f.block || "");
          const b = pinned[f.rootId];
          if (!b.groups[key2]) {
            b.groups[key2] = [];
            b.order.push(key2);
          }
          b.groups[key2].push(f);
        }
        const items = [];
        for (const rootId of byRoot) {
          const root = roots[rootId];
          const rb = root.absoluteBoundingBox;
          const width = rb ? rb.width : root.width;
          const d = digest[rootId];
          if (d.order.length) {
            items.push({
              marker: commentMarker("DIGEST", rootId),
              message: digestText(d.groups, d.order),
              client_meta: anchorOnRoot(rootId, { x: width / 2, y: 0 })
            });
          }
          let slot = 0;
          for (const key2 of pinned[rootId].order) {
            const group = pinned[rootId].groups[key2];
            const rule = group[0].rule;
            let offset = null;
            for (const g of group) {
              if (g.nodeId === rootId) break;
              const node = await figma.getNodeByIdAsync(g.nodeId);
              if (!node || node.removed || !("type" in node)) continue;
              offset = offsetInRoot(node, root);
              if (offset) break;
            }
            if (!offset) offset = { x: COMMENT_INSET, y: COMMENT_INSET + slot++ * COMMENT_STEP };
            items.push({
              marker: commentMarker(rule, rootId, group[0].block),
              message: commentText(group),
              client_meta: anchorOnRoot(rootId, offset)
            });
          }
        }
        if (!items.length) return "";
        figma.ui.postMessage({ type: "start-comments", token, fileKey: key, items, limit: COMMENT_LIMIT });
        return "comments are being posted\u2026";
      }
      var cleanArmed = false;
      async function requestCommentCleanup() {
        const token = await auditToken();
        if (!token) {
          sendStatus("Comments \u2014 add a Figma token in Settings first", "error", false, true);
          return;
        }
        const key = figma.fileKey;
        if (!key) {
          sendStatus("Comments \u2014 reimport the plugin from manifest", "error", false, true);
          return;
        }
        figma.ui.postMessage({ type: "start-clean", token, fileKey: key, confirm: cleanArmed });
      }
      var spellPending = null;
      var spellNote = "";
      function requestSpellCheck(ctx) {
        const rare = [];
        ctx.words.forEach((v, w) => {
          if (v.count < WORD_KNOWN_AT) rare.push(w);
        });
        spellNote = "";
        if (!rare.length) return Promise.resolve([]);
        return new Promise((resolve) => {
          let done = false;
          const finish = (bad, error) => {
            if (done) return;
            done = true;
            spellPending = null;
            if (error) spellNote = " \xB7 spelling skipped: " + error;
            const out = [];
            for (const w of bad) {
              const slot = ctx.words.get(w);
              if (!slot) continue;
              out.push({
                rule: "B03",
                title: AUDIT_TITLES.B03,
                severity: "warn",
                text: `"${w}" \u2014 \u0442\u0430\u043A\u043E\u0433\u043E \u0441\u043B\u043E\u0432\u0430 \u043D\u0435\u0442 \u0432 \u0441\u043B\u043E\u0432\u0430\u0440\u0435.`,
                nodeId: slot.node.id,
                nodeName: slot.node.name,
                rootId: slot.root.id,
                rootName: slot.root.name
              });
            }
            resolve(out);
          };
          spellPending = (bad) => finish(bad);
          figma.ui.postMessage({ type: "start-spell", words: rare });
          setTimeout(() => finish([], "the dictionary did not answer in 30 seconds"), 3e4);
        });
      }
      async function runAudit() {
        const roots = auditRoots();
        if (!roots.length) {
          sendStatus("Nothing to check \u2014 select a screen or a block", "error");
          return;
        }
        sendStatus("Checking\u2026", "", true);
        const wasSkipping = figma.skipInvisibleInstanceChildren;
        let scan;
        try {
          figma.skipInvisibleInstanceChildren = true;
          scan = await collectFindings(roots);
        } finally {
          figma.skipInvisibleInstanceChildren = wasSkipping;
        }
        const { findings, tokens } = scan;
        const spelled = await requestSpellCheck(scan.ctx);
        if (spelled.length) {
          findings.push(...spelled);
          const rank = { block: 0, warn: 1, hint: 2 };
          findings.sort((a, b) => rank[a.severity] - rank[b.severity]);
        }
        const blocks = findings.filter((f) => f.severity === "block").length;
        const warns = findings.filter((f) => f.severity === "warn").length;
        const hints = findings.filter((f) => f.severity === "hint").length;
        const fixable = findings.filter((f) => f.fix).length;
        const byRoot = [];
        const rootSlot = {};
        const seenNodes = /* @__PURE__ */ new Set();
        let offPage = 0, hidden = 0, selectable = 0;
        for (const f of findings) {
          if (seenNodes.has(f.nodeId)) continue;
          seenNodes.add(f.nodeId);
          const node = await figma.getNodeByIdAsync(f.nodeId);
          if (!node || node.removed || !("type" in node) || node.type === "PAGE" || node.type === "DOCUMENT") continue;
          if (!auditOnCurrentPage(node)) {
            offPage++;
            continue;
          }
          selectable++;
          if (!rootSlot[f.rootId]) {
            rootSlot[f.rootId] = [];
            byRoot.push({ root: f.rootId, nodes: rootSlot[f.rootId] });
          }
          rootSlot[f.rootId].push(node);
        }
        const picked = [];
        for (let round = 0; picked.length < AUDIT_SELECT_LIMIT; round++) {
          let addedThisRound = 0;
          for (const slot of byRoot) {
            if (round >= slot.nodes.length) continue;
            if (picked.length >= AUDIT_SELECT_LIMIT) break;
            picked.push(slot.nodes[round]);
            addedThisRound++;
          }
          if (!addedThisRound) break;
        }
        hidden = selectable - picked.length;
        if (picked.length) {
          figma.currentPage.selection = picked;
          if (picked.length <= 30) figma.viewport.scrollAndZoomIntoView(picked);
        }
        const note = (tokens.libraryScanTruncated ? ` \xB7 library scan capped at ${LIBRARY_SCAN_LIMIT} colours` : "") + spellNote;
        if (!findings.length) {
          sendStatus(`Audit \u2014 no findings on ${plural(roots.length, "node", "nodes")}${note}`, "success");
          return;
        }
        const commentNote = await requestAuditComments(findings);
        const parts = [`Audit \u2014 ${plural(findings.length, "finding", "findings")} on ${plural(roots.length, "node", "nodes")}`];
        if (blocks) parts.push(`${blocks} blocking`);
        if (warns) parts.push(plural(warns, "warning", "warnings"));
        if (hints) parts.push(plural(hints, "hint", "hints"));
        if (fixable) parts.push(`${fixable} auto-fixable`);
        if (hidden) parts.push(`showing first ${picked.length}`);
        if (offPage) parts.push(`${offPage} on other pages`);
        if (commentNote) parts.push(commentNote);
        sendStatus(parts.join(" \xB7 ") + note, "");
      }
      var VALUE_SCAN_LIMIT = 300;
      async function floatOfValue(val, depth) {
        if (typeof val === "number") return val;
        if (val && typeof val === "object" && val.type === "VARIABLE_ALIAS" && depth < 5) {
          const target = await figma.variables.getVariableByIdAsync(String(val.id));
          if (!target) return null;
          return await stableFloatOfVariable(target, depth + 1);
        }
        return null;
      }
      async function stableFloatOfVariable(v, depth) {
        if (v.resolvedType !== "FLOAT") return null;
        const col = await figma.variables.getVariableCollectionByIdAsync(v.variableCollectionId);
        if (!col || !col.modes.length) return null;
        let value = null;
        for (const m of col.modes) {
          const n = await floatOfValue(v.valuesByMode[m.modeId], depth);
          if (n === null) return null;
          if (value === null) value = n;
          else if (value !== n) return null;
        }
        return value;
      }
      async function buildValueIndex() {
        const index = /* @__PURE__ */ new Map();
        const seen = /* @__PURE__ */ new Set();
        const add = async (v) => {
          if (seen.has(v.id)) return;
          seen.add(v.id);
          const value = await stableFloatOfVariable(v, 0);
          if (value === null) return;
          const list = index.get(value) || [];
          list.push({ id: v.id, name: v.name, scopes: v.scopes });
          index.set(value, list);
        };
        for (const v of await figma.variables.getLocalVariablesAsync("FLOAT")) await add(v);
        try {
          let imported = 0;
          for (const col of await figma.teamLibrary.getAvailableLibraryVariableCollectionsAsync()) {
            const vars = await figma.teamLibrary.getVariablesInLibraryCollectionAsync(col.key);
            for (const lv of vars) {
              if (lv.resolvedType !== "FLOAT") continue;
              if (imported >= VALUE_SCAN_LIMIT) break;
              imported++;
              try {
                const v = await figma.variables.importVariableByKeyAsync(lv.key);
                if (v) await add(v);
              } catch (_e) {
              }
            }
            if (imported >= VALUE_SCAN_LIMIT) break;
          }
        } catch (_e) {
        }
        return index;
      }
      function valueScopeFits(scopes, want) {
        if (!scopes.length) return true;
        return scopes.indexOf("ALL_SCOPES") >= 0 || scopes.indexOf(want) >= 0;
      }
      var GAP_FIELDS = ["paddingLeft", "paddingRight", "paddingTop", "paddingBottom"];
      var CORNER_FIELDS = ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"];
      var STROKE_SIDE_FIELDS = ["strokeTopWeight", "strokeRightWeight", "strokeBottomWeight", "strokeLeftWeight"];
      function auditValueTargets(n) {
        const a = n;
        const bv = a.boundVariables || {};
        const free = (f) => {
          const b = bv[f];
          return !b || Array.isArray(b) && !b.length;
        };
        const num = (x) => typeof x === "number" && isFinite(x) && x > 0;
        const out = [];
        if (a.layoutMode === "HORIZONTAL" || a.layoutMode === "VERTICAL") {
          for (const f of GAP_FIELDS) if (num(a[f]) && free(f)) out.push({ fields: [f], value: a[f], scope: "GAP" });
          if (a.primaryAxisAlignItems !== "SPACE_BETWEEN" && num(a.itemSpacing) && free("itemSpacing")) {
            out.push({ fields: ["itemSpacing"], value: a.itemSpacing, scope: "GAP" });
          }
          if (a.layoutWrap === "WRAP" && a.counterAxisAlignContent !== "SPACE_BETWEEN" && num(a.counterAxisSpacing) && free("counterAxisSpacing")) {
            out.push({ fields: ["counterAxisSpacing"], value: a.counterAxisSpacing, scope: "GAP" });
          }
        }
        if ("topLeftRadius" in n && free("cornerRadius")) {
          if (num(a.cornerRadius) && CORNER_FIELDS.every(free) && !auditIsPill(n, a.cornerRadius)) {
            out.push({ fields: CORNER_FIELDS.slice(), value: a.cornerRadius, scope: "CORNER_RADIUS" });
          } else if (a.cornerRadius === figma.mixed) {
            for (const f of CORNER_FIELDS) if (num(a[f]) && free(f)) out.push({ fields: [f], value: a[f], scope: "CORNER_RADIUS" });
          }
        }
        if (Array.isArray(a.strokes) && a.strokes.some((p) => p && p.visible !== false)) {
          if (num(a.strokeWeight) && free("strokeWeight")) {
            out.push({ fields: ["strokeWeight"], value: a.strokeWeight, scope: "STROKE_FLOAT" });
          } else if (a.strokeWeight === figma.mixed) {
            for (const f of STROKE_SIDE_FIELDS) if (num(a[f]) && free(f)) out.push({ fields: [f], value: a[f], scope: "STROKE_FLOAT" });
          }
        }
        if (n.type === "TEXT" && !a.textStyleId) {
          if (num(a.fontSize) && free("fontSize")) out.push({ fields: ["fontSize"], value: a.fontSize, scope: "FONT_SIZE" });
          const lh = a.lineHeight;
          if (lh && typeof lh === "object" && lh.unit === "PIXELS" && num(lh.value) && free("lineHeight")) {
            out.push({ fields: ["lineHeight"], value: lh.value, scope: "LINE_HEIGHT" });
          }
        }
        return out;
      }
      async function auditLoadFonts(t) {
        try {
          const fn = t.fontName;
          if (fn === figma.mixed) {
            for (const seg of t.getStyledTextSegments(["fontName"])) await figma.loadFontAsync(seg.fontName);
          } else {
            await figma.loadFontAsync(fn);
          }
          return true;
        } catch (_e) {
          return false;
        }
      }
      async function auditBindValues(roots) {
        const run = { bound: 0, noToken: 0, ambiguous: 0, skipped: 0 };
        const index = await buildValueIndex();
        if (!index.size) return run;
        const varCache = /* @__PURE__ */ new Map();
        const varById = async (id) => {
          const hit = varCache.get(id);
          if (hit !== void 0) return hit;
          let v = null;
          try {
            v = await figma.variables.getVariableByIdAsync(id);
          } catch (_e) {
            v = null;
          }
          varCache.set(id, v);
          return v;
        };
        const fontsLoaded = /* @__PURE__ */ new Set();
        const visit = async (n) => {
          if (auditWritable(n)) {
            for (const t of auditValueTargets(n)) {
              const cands = (index.get(t.value) || []).filter((c) => valueScopeFits(c.scopes, t.scope));
              if (!cands.length) {
                run.noToken++;
                continue;
              }
              if (cands.length > 1) {
                run.ambiguous++;
                continue;
              }
              const v = await varById(cands[0].id);
              if (!v) {
                run.skipped++;
                continue;
              }
              if (n.type === "TEXT" && !fontsLoaded.has(n.id)) {
                if (!await auditLoadFonts(n)) {
                  run.skipped++;
                  continue;
                }
                fontsLoaded.add(n.id);
              }
              try {
                for (const f of t.fields) n.setBoundVariable(f, v);
                run.bound++;
              } catch (_e) {
                run.skipped++;
              }
            }
          }
          if (n.type === "INSTANCE" || n.type === "COMPONENT" || n.type === "COMPONENT_SET") return;
          if ("children" in n) for (const c of n.children) await visit(c);
        };
        for (const r of roots) await visit(r);
        return run;
      }
      async function runAuditFix() {
        const roots = auditRoots();
        if (!roots.length) {
          sendStatus("Nothing to fix \u2014 select a screen or a block", "error");
          return;
        }
        sendStatus("Fixing\u2026", "", true);
        const { findings } = await collectFindings(roots);
        let bound = 0, skipped = 0;
        await stylesBeginWrite("Booster \u2014 Audit Fix");
        for (const f of findings) {
          if (!f.fix || f.fix.kind !== "bindPaint") continue;
          const node = await figma.getNodeByIdAsync(f.nodeId);
          if (!node || node.removed || !("type" in node)) {
            skipped++;
            continue;
          }
          const n = node;
          try {
            const fix = f.fix;
            const v = await figma.variables.getVariableByIdAsync(fix.variableId);
            const list = n[fix.target];
            if (!v || !Array.isArray(list)) {
              skipped++;
              continue;
            }
            const copy = list.slice();
            const paint = copy[fix.index];
            if (!paint || paint.type !== "SOLID" || paintKey(paint) !== fix.key || paintBinding(paint) || !auditWritable(n)) {
              skipped++;
              continue;
            }
            copy[fix.index] = figma.variables.setBoundVariableForPaint(paint, "color", v);
            n[fix.target] = copy;
            bound++;
          } catch (_e) {
            skipped++;
          }
        }
        let renamed = 0;
        for (const f of findings) {
          if (!f.fix || f.fix.kind !== "rename") continue;
          const node = await figma.getNodeByIdAsync(f.nodeId);
          if (!node || node.removed || !("type" in node)) {
            skipped++;
            continue;
          }
          const nd = node;
          if (!GENERIC_NAME_RE.test(nd.name || "") || !auditWritable(nd)) {
            skipped++;
            continue;
          }
          const base = suggestedName(nd);
          if (!base) {
            skipped++;
            continue;
          }
          try {
            let name = base;
            const siblings = nd.parent && "children" in nd.parent ? nd.parent.children.filter((k) => k !== nd).map((k) => k.name) : [];
            for (let i = 2; siblings.indexOf(name) >= 0 && i < 100; i++) name = base + " " + i;
            nd.name = name;
            renamed++;
          } catch (_e) {
            skipped++;
          }
        }
        const vals = await auditBindValues(roots);
        bound += vals.bound;
        skipped += vals.skipped;
        const parts = [bound ? `Bound ${plural(bound, "value", "values")}` : "Nothing that can be bound safely"];
        if (renamed) parts.push(`${plural(renamed, "layer", "layers")} renamed`);
        if (vals.noToken) parts.push(`${vals.noToken} had no token`);
        if (vals.ambiguous) parts.push(`${vals.ambiguous} ambiguous`);
        if (skipped) parts.push(`${skipped} skipped`);
        if (bound) figma.commitUndo();
        sendStatus(parts.join(" \xB7 "), bound ? "success" : "error");
      }
      async function runAuditFixRadius() {
        const roots = auditRoots();
        if (!roots.length) {
          sendStatus("Nothing to fix \u2014 select a screen or a block", "error");
          return;
        }
        sendStatus("Fixing radii\u2026", "", true);
        const { findings } = await collectFindings(roots);
        let radii = 0, skipped = 0;
        if (findings.some((f) => f.fix && f.fix.kind === "radius")) await stylesBeginWrite("Booster \u2014 Radius");
        for (const f of findings) {
          if (!f.fix || f.fix.kind !== "radius") continue;
          const node = await figma.getNodeByIdAsync(f.nodeId);
          if (!node || node.removed || !("type" in node)) {
            skipped++;
            continue;
          }
          const n = node;
          try {
            const parent = n.parent;
            if (!parent || !("type" in parent) || !auditWritable(n)) {
              skipped++;
              continue;
            }
            const pn = parent;
            const outer = auditRadiusOf(pn), inner = auditRadiusOf(n);
            if (!outer.value || !outer.uniform || !inner.uniform || pn.type === "GROUP" || auditIsPill(pn, outer.value)) {
              skipped++;
              continue;
            }
            const gl = n.x, gr = pn.width - (n.x + n.width), gt = n.y, gb = pn.height - (n.y + n.height);
            const even = Math.abs(gl - gr) < 1.5 && Math.abs(gt - gb) < 1.5 && Math.abs(gl - gt) < 1.5;
            const expected = Math.round(outer.value - gl);
            if (!even || gl <= 0.5 || gl >= outer.value || Math.abs(inner.value - expected) <= 2) {
              skipped++;
              continue;
            }
            if ("cornerRadius" in n && typeof n.cornerRadius === "number") {
              n.cornerRadius = expected;
              radii++;
            } else skipped++;
          } catch (_e) {
            skipped++;
          }
        }
        let line = radii ? `Radius fixed on ${plural(radii, "layer", "layers")}` : "No radius to fix";
        if (skipped) line += ` \xB7 ${skipped} skipped`;
        if (radii) figma.commitUndo();
        sendStatus(line, radii ? "success" : "error");
      }
      var TOKEN_USAGE_NODE_LIMIT = 3e5;
      function countAliasIds(o, out, depth) {
        if (!o || typeof o !== "object" || depth > 4) return;
        if (Array.isArray(o)) {
          for (const x of o) countAliasIds(x, out, depth + 1);
          return;
        }
        if (o.type === "VARIABLE_ALIAS" && typeof o.id === "string") {
          out.set(o.id, (out.get(o.id) || 0) + 1);
          return;
        }
        for (const k of Object.keys(o)) countAliasIds(o[k], out, depth + 1);
      }
      async function documentVariableUsage() {
        const uses = /* @__PURE__ */ new Map();
        try {
          await figma.loadAllPagesAsync();
        } catch (_e) {
        }
        const current = figma.currentPage;
        const pages = [current];
        for (const p of figma.root.children) if (p !== current) pages.push(p);
        let seen = 0;
        for (const page of pages) {
          const stack = [];
          for (let i = page.children.length - 1; i >= 0; i--) stack.push(page.children[i]);
          while (stack.length) {
            if (seen >= TOKEN_USAGE_NODE_LIMIT) return uses;
            const n = stack.pop();
            seen++;
            try {
              const a = n;
              countAliasIds(a.boundVariables, uses, 0);
              for (const prop of ["fills", "strokes"]) {
                const list = prop in n ? a[prop] : null;
                if (!Array.isArray(list)) continue;
                for (const p of list) {
                  if (!p || typeof p.type !== "string" || p.type.indexOf("GRADIENT") !== 0) continue;
                  for (const s of p.gradientStops || []) {
                    const id = boundColourId(s);
                    if (id) uses.set(id, (uses.get(id) || 0) + 1);
                  }
                }
              }
            } catch (_e) {
            }
            if ("children" in n) {
              const kids = n.children;
              for (let i = kids.length - 1; i >= 0; i--) stack.push(kids[i]);
            }
            if (seen % 2e3 === 0) await stylesYield();
          }
        }
        return uses;
      }
      async function variableColourValues(v, depth, out) {
        if (depth > 4) return;
        for (const k of Object.keys(v.valuesByMode)) {
          const val = v.valuesByMode[k];
          if (val && typeof val === "object" && val.type === "VARIABLE_ALIAS") {
            const target = await stylesVarById(String(val.id));
            if (target) await variableColourValues(target, depth + 1, out);
          } else if (val && typeof val === "object" && "r" in val) {
            out.add(colourKey(val, typeof val.a === "number" ? val.a : 1));
          }
        }
      }
      async function buildColourCatalogue() {
        const uses = await documentVariableUsage();
        const vars = /* @__PURE__ */ new Map();
        try {
          for (const v of await figma.variables.getLocalVariablesAsync("COLOR")) {
            vars.set(v.id, v);
            stylesVarCache.set(v.id, v);
          }
        } catch (_e) {
        }
        for (const id of Array.from(uses.keys())) {
          if (vars.has(id)) continue;
          const v = await stylesVarById(id);
          if (v && v.resolvedType === "COLOR") vars.set(id, v);
        }
        const index = /* @__PURE__ */ new Map();
        let size = 0;
        for (const v of Array.from(vars.values())) {
          const values = /* @__PURE__ */ new Set();
          try {
            await variableColourValues(v, 0, values);
          } catch (_e) {
            continue;
          }
          if (!values.size) continue;
          const tok = {
            n: v.name,
            id: v.id,
            v: Array.from(values),
            s: (v.scopes || []).join(", "),
            t: await variableIsThemed(v.id, 0),
            r: !!v.remote,
            u: uses.get(v.id) || 0
          };
          size++;
          for (const key of tok.v) {
            const list = index.get(key) || [];
            list.push(tok);
            index.set(key, list);
          }
        }
        return { index, size };
      }
      function tokenFitsSlot(tok, slot) {
        const s = tok.s.toUpperCase();
        const has = (x) => s.indexOf(x) >= 0;
        if (has("ALL_SCOPES")) return true;
        if (slot === "stroke") return has("STROKE");
        if (slot === "effect") return has("EFFECT_COLOR");
        if (slot === "textFill") return has("ALL_FILLS") || has("TEXT_FILL");
        return has("ALL_FILLS") || has("FRAME_FILL") || has("SHAPE_FILL");
      }
      function stylesHex6(c) {
        const h = (v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0");
        return ("#" + h(c.r) + h(c.g) + h(c.b)).toUpperCase();
      }
      function colourKey(c, alpha) {
        const pct = Math.round(Math.max(0, Math.min(1, alpha)) * 100);
        return pct >= 100 ? stylesHex6(c) : stylesHex6(c) + "@" + pct + "%";
      }
      function sameColour(a, c, alpha) {
        const ch = (x, y) => Math.abs(Math.round(x * 255) - Math.round(y * 255)) <= 1;
        return ch(a.r, c.r) && ch(a.g, c.g) && ch(a.b, c.b) && Math.abs(a.a - alpha) <= 6e-3;
      }
      function stylesYield() {
        return new Promise((res) => setTimeout(() => res(), 0));
      }
      function stylesAnnounce(count, what) {
        if (count >= 1500) figma.notify(`${what} ${count} layers\u2026`, { timeout: 2e3 });
      }
      function resetStylesCaches() {
        stylesVarCache.clear();
        stylesThemedCache.clear();
      }
      function stylesInsideInstance(n) {
        let p = n;
        while (p && p.type !== "PAGE" && p.type !== "DOCUMENT") {
          if (p.type === "INSTANCE") return true;
          p = p.parent;
        }
        return false;
      }
      function stylesWritable(n) {
        let p = n;
        while (p && p.type !== "PAGE" && p.type !== "DOCUMENT") {
          if (p.locked) return false;
          if ((p.type === "COMPONENT" || p.type === "COMPONENT_SET") && p.remote) return false;
          p = p.parent;
        }
        return true;
      }
      function collectStylesScope() {
        const nodes = [];
        const inInstance = /* @__PURE__ */ new Set();
        let locked = 0;
        let remote = 0;
        const walk = (n, ins) => {
          if (n.locked) {
            locked++;
            return;
          }
          if ((n.type === "COMPONENT" || n.type === "COMPONENT_SET") && n.remote) {
            remote++;
            return;
          }
          nodes.push(n);
          if (ins) inInstance.add(n.id);
          if ("children" in n) {
            const deeper = ins || n.type === "INSTANCE";
            for (const c of n.children) walk(c, deeper);
          }
        };
        const sel = figma.currentPage.selection;
        if (sel.length) for (const n of sel) walk(n, stylesInsideInstance(n.parent));
        else for (const n of figma.currentPage.children) walk(n, false);
        const label = sel.length ? `${sel.length} selected layer${sel.length === 1 ? "" : "s"} + everything inside` : `the whole page "${figma.currentPage.name}"`;
        return { nodes, inInstance, locked, remote, label };
      }
      var stylesVarCache = /* @__PURE__ */ new Map();
      async function stylesVarById(id) {
        const hit = stylesVarCache.get(id);
        if (hit !== void 0) return hit;
        let v = null;
        try {
          v = await figma.variables.getVariableByIdAsync(id);
        } catch (_e) {
          v = null;
        }
        stylesVarCache.set(id, v);
        return v;
      }
      function stylesResolve(v, node) {
        try {
          const r = v.resolveForConsumer(node);
          const val = r.value;
          if (r.resolvedType !== "COLOR" || !val || typeof val !== "object" || !("r" in val)) return null;
          return { r: val.r, g: val.g, b: val.b, a: typeof val.a === "number" ? val.a : 1 };
        } catch (_e) {
          return null;
        }
      }
      var stylesThemedCache = /* @__PURE__ */ new Map();
      async function variableIsThemed(id, depth) {
        const hit = stylesThemedCache.get(id);
        if (hit !== void 0) return hit;
        if (depth > 4) return false;
        const v = await stylesVarById(id);
        if (!v) {
          stylesThemedCache.set(id, false);
          return false;
        }
        const keys = Object.keys(v.valuesByMode);
        let themed = false;
        if (keys.length <= 1) {
          const only = keys.length ? v.valuesByMode[keys[0]] : null;
          if (only && typeof only === "object" && only.type === "VARIABLE_ALIAS") {
            themed = await variableIsThemed(String(only.id), depth + 1);
          }
        } else {
          const sigs = /* @__PURE__ */ new Set();
          for (const k of keys) {
            const val = v.valuesByMode[k];
            if (val && typeof val === "object" && val.type === "VARIABLE_ALIAS") {
              sigs.add("alias:" + val.id);
              if (await variableIsThemed(String(val.id), depth + 1)) themed = true;
            } else if (val && typeof val === "object" && "r" in val) {
              sigs.add(colourKey(val, typeof val.a === "number" ? val.a : 1));
            } else {
              sigs.add(String(val));
            }
          }
          if (sigs.size > 1) themed = true;
        }
        stylesThemedCache.set(id, themed);
        return themed;
      }
      function newStripStats() {
        return {
          changed: 0,
          fillStyles: 0,
          strokeStyles: 0,
          effectStyles: 0,
          paintVars: 0,
          stopVars: 0,
          effectVars: 0,
          textRanges: 0,
          textSkipped: 0,
          unresolved: 0,
          failed: 0,
          varUses: /* @__PURE__ */ new Map()
        };
      }
      function boundColourId(o) {
        const bv = o && o.boundVariables;
        return bv && bv.color && bv.color.id ? String(bv.color.id) : null;
      }
      function withoutBoundVariables(o) {
        const c = {};
        for (const k of Object.keys(o)) if (k !== "boundVariables") c[k] = o[k];
        return c;
      }
      async function literalisePaints(list, node, st) {
        const out = [];
        let bindings = 0;
        for (const p of list) {
          if (p.type === "SOLID") {
            const id = boundColourId(p);
            if (!id) {
              out.push(p);
              continue;
            }
            bindings++;
            st.paintVars++;
            st.varUses.set(id, (st.varUses.get(id) || 0) + 1);
            const lit = withoutBoundVariables(p);
            const v = await stylesVarById(id);
            const rgba = v ? stylesResolve(v, node) : null;
            if (rgba) {
              lit.color = { r: rgba.r, g: rgba.g, b: rgba.b };
              lit.opacity = rgba.a;
            } else {
              st.unresolved++;
            }
            out.push(lit);
          } else if (p.type === "GRADIENT_LINEAR" || p.type === "GRADIENT_RADIAL" || p.type === "GRADIENT_ANGULAR" || p.type === "GRADIENT_DIAMOND") {
            const stops = p.gradientStops;
            let touched = false;
            const next = [];
            for (const s of stops) {
              const id = boundColourId(s);
              if (!id) {
                next.push(s);
                continue;
              }
              touched = true;
              bindings++;
              st.stopVars++;
              st.varUses.set(id, (st.varUses.get(id) || 0) + 1);
              const lit = withoutBoundVariables(s);
              const v = await stylesVarById(id);
              const rgba = v ? stylesResolve(v, node) : null;
              if (rgba) lit.color = { r: rgba.r, g: rgba.g, b: rgba.b, a: rgba.a };
              else st.unresolved++;
              next.push(lit);
            }
            if (!touched) {
              out.push(p);
              continue;
            }
            const g = withoutBoundVariables(p);
            g.gradientStops = next;
            out.push(g);
          } else {
            out.push(p);
          }
        }
        return { paints: out, bindings };
      }
      async function literaliseEffects(list, node, st) {
        const out = [];
        let bindings = 0;
        for (const e of list) {
          const id = boundColourId(e);
          if (!id) {
            out.push(e);
            continue;
          }
          bindings++;
          st.effectVars++;
          st.varUses.set(id, (st.varUses.get(id) || 0) + 1);
          const lit = withoutBoundVariables(e);
          const bv = e.boundVariables || {};
          const rest = {};
          for (const k of Object.keys(bv)) if (k !== "color") rest[k] = bv[k];
          if (Object.keys(rest).length) lit.boundVariables = rest;
          const v = await stylesVarById(id);
          const rgba = v ? stylesResolve(v, node) : null;
          if (rgba) lit.color = { r: rgba.r, g: rgba.g, b: rgba.b, a: rgba.a };
          else st.unresolved++;
          out.push(lit);
        }
        return { effects: out, bindings };
      }
      async function stripTextRanges(t, st, apply) {
        let segs;
        try {
          segs = t.getStyledTextSegments(["fills", "fillStyleId"]);
        } catch (_e) {
          st.textSkipped++;
          return false;
        }
        const plans = [];
        for (const s of segs) {
          const styled = !!s.fillStyleId;
          const lit = await literalisePaints(s.fills || [], t, st);
          if (styled) st.fillStyles++;
          if (styled || lit.bindings) plans.push({ start: s.start, end: s.end, paints: lit.paints, styled });
        }
        if (!plans.length) return false;
        if (!apply) {
          st.textRanges += plans.length;
          return true;
        }
        try {
          for (const seg of t.getStyledTextSegments(["fontName"])) await figma.loadFontAsync(seg.fontName);
        } catch (_e) {
          st.textSkipped++;
          return false;
        }
        let wrote = false;
        for (const p of plans) {
          try {
            if (p.styled) {
              try {
                await t.setRangeFillStyleIdAsync(p.start, p.end, "");
              } catch (_e) {
              }
            }
            t.setRangeFills(p.start, p.end, p.paints);
            st.textRanges++;
            wrote = true;
          } catch (_e) {
            st.failed++;
          }
        }
        return wrote;
      }
      async function stripNodeColours(n, st, apply) {
        const a = n;
        let touched = false;
        if ("fills" in n) {
          if (n.type === "TEXT" && (a.fills === figma.mixed || a.fillStyleId === figma.mixed)) {
            if (await stripTextRanges(n, st, apply)) touched = true;
          } else if (Array.isArray(a.fills)) {
            const styled = !!a.fillStyleId && a.fillStyleId !== figma.mixed;
            const lit = await literalisePaints(a.fills, n, st);
            if (styled || lit.bindings) {
              if (styled) st.fillStyles++;
              touched = true;
              if (apply) {
                if (styled && typeof a.setFillStyleIdAsync === "function") await a.setFillStyleIdAsync("");
                a.fills = lit.paints;
              }
            }
          }
        }
        if ("strokes" in n && Array.isArray(a.strokes)) {
          const styled = !!a.strokeStyleId && a.strokeStyleId !== figma.mixed;
          const lit = await literalisePaints(a.strokes, n, st);
          if (styled || lit.bindings) {
            if (styled) st.strokeStyles++;
            touched = true;
            if (apply) {
              if (styled && typeof a.setStrokeStyleIdAsync === "function") await a.setStrokeStyleIdAsync("");
              a.strokes = lit.paints;
            }
          }
        }
        if ("effects" in n && Array.isArray(a.effects)) {
          const styled = !!a.effectStyleId && a.effectStyleId !== figma.mixed;
          const lit = await literaliseEffects(a.effects, n, st);
          if (styled || lit.bindings) {
            if (styled) st.effectStyles++;
            touched = true;
            if (apply) {
              if (styled && typeof a.setEffectStyleIdAsync === "function") await a.setEffectStyleIdAsync("");
              a.effects = lit.effects;
            }
          }
        }
        if (touched) st.changed++;
        return touched;
      }
      function plural(n, one, many) {
        return `${n} ${n === 1 ? one : many}`;
      }
      async function stylesBeginWrite(title) {
        figma.commitUndo();
        try {
          await figma.saveVersionHistoryAsync(title);
        } catch (_e) {
        }
      }
      async function stripThemedCounts(st) {
        let tokens = 0;
        let bindings = 0;
        const entries = [];
        st.varUses.forEach((uses, id) => entries.push({ id, uses }));
        for (const e of entries) {
          if (await variableIsThemed(e.id, 0)) {
            tokens++;
            bindings += e.uses;
          }
        }
        return { tokens, bindings };
      }
      var stylesDeleteArmed = null;
      async function stylesDelete() {
        resetStylesCaches();
        const scope = collectStylesScope();
        if (!scope.nodes.length) {
          sendStatus("Nothing in scope \u2014 select something or open a page with layers", "error");
          return;
        }
        stylesAnnounce(scope.nodes.length, "Delete \u2014 reading");
        const scan = newStripStats();
        const nodeIds = [];
        for (let i = 0; i < scope.nodes.length; i++) {
          const n = scope.nodes[i];
          let hit = false;
          try {
            hit = await stripNodeColours(n, scan, false);
          } catch (_e) {
          }
          if (hit) nodeIds.push(n.id);
          if (i % 300 === 299) await stylesYield();
        }
        if (!nodeIds.length) {
          sendStatus("Nothing to detach", "");
          return;
        }
        if (figma.currentPage.selection.length === 0) {
          const now = Date.now();
          if (!stylesDeleteArmed || now > stylesDeleteArmed.until || stylesDeleteArmed.page !== figma.currentPage.id) {
            stylesDeleteArmed = { until: now + 1e4, page: figma.currentPage.id };
            sendStatus(`Nothing selected: ${nodeIds.length} layer(s) on this page would lose their colour bindings. Press Delete again within 10 s to do it.`, "error");
            return;
          }
        }
        stylesDeleteArmed = null;
        await stylesBeginWrite("Booster \xB7 Styles Delete \u2014 before");
        const st = newStripStats();
        let skipped = 0;
        for (let i = 0; i < nodeIds.length; i++) {
          const node = await figma.getNodeByIdAsync(nodeIds[i]);
          if (!node || node.removed || !("type" in node)) {
            skipped++;
            continue;
          }
          const n = node;
          if (!stylesWritable(n)) {
            skipped++;
            continue;
          }
          try {
            await stripNodeColours(n, st, true);
          } catch (_e) {
            st.failed++;
          }
          if (i % 100 === 99) await stylesYield();
        }
        figma.commitUndo();
        const themed = await stripThemedCounts(st);
        skipped += st.textSkipped + st.failed;
        if (!st.changed) {
          sendStatus("Nothing to detach", "");
          return;
        }
        let line = `Detached ${plural(st.changed, "layer", "layers")}`;
        if (themed.bindings) line += ` \xB7 ${plural(themed.bindings, "theme binding", "theme bindings")} frozen`;
        if (skipped) line += ` \xB7 ${skipped} skipped`;
        sendStatus(line, "success");
      }
      function fixRank(a, b) {
        if (a.t !== b.t) return a.t ? 1 : -1;
        if (a.r !== b.r) return a.r ? -1 : 1;
        if (a.u !== b.u) return b.u - a.u;
        return a.n < b.n ? -1 : a.n > b.n ? 1 : 0;
      }
      async function planColourBind(node, slot, colour, alpha, plan) {
        const key = colourKey(colour, alpha);
        const cands = plan.tokens.get(key);
        if (!cands || !cands.length) {
          plan.unmatched.set(key, (plan.unmatched.get(key) || 0) + 1);
          return null;
        }
        const fitting = cands.filter((t) => tokenFitsSlot(t, slot)).sort(fixRank);
        if (!fitting.length) {
          plan.scopeSkipped++;
          return null;
        }
        if (fitting.length > 1 && plan.ambiguous.length < 40) {
          plan.ambiguous.push({ key, chosen: fitting[0].n, other: fitting[1].n });
        }
        for (const tok of fitting) {
          const v = await stylesVarById(tok.id);
          if (!v) {
            plan.lookupFailed++;
            continue;
          }
          const rgba = stylesResolve(v, node);
          if (!rgba || !sameColour(rgba, colour, alpha)) {
            plan.verifyFailed++;
            continue;
          }
          return tok;
        }
        return null;
      }
      async function fixScanNode(n, inInstance, plan) {
        const a = n;
        const bindsBefore = plan.binds.length;
        const paintSlots = [];
        if ("fills" in n) {
          if (n.type === "TEXT" && (a.fills === figma.mixed || a.fillStyleId === figma.mixed)) plan.mixedText++;
          else if (Array.isArray(a.fills)) paintSlots.push({ prop: "fills", styleId: a.fillStyleId, slot: n.type === "TEXT" ? "textFill" : "fill" });
        }
        if ("strokes" in n && Array.isArray(a.strokes)) paintSlots.push({ prop: "strokes", styleId: a.strokeStyleId, slot: "stroke" });
        for (const g of paintSlots) {
          if (g.styleId && g.styleId !== figma.mixed) {
            plan.underStyle++;
            continue;
          }
          const list = a[g.prop];
          for (let i = 0; i < list.length; i++) {
            const p = list[i];
            if (p.type !== "SOLID" || p.visible === false) continue;
            if (boundColourId(p)) {
              plan.alreadyBound++;
              continue;
            }
            const alpha = typeof p.opacity === "number" ? p.opacity : 1;
            const tok = await planColourBind(n, g.slot, p.color, alpha, plan);
            if (tok) plan.binds.push({ nodeId: n.id, nodeName: n.name, slot: g.prop, index: i, key: colourKey(p.color, alpha), tokId: tok.id, token: tok.n });
          }
        }
        if ("effects" in n && Array.isArray(a.effects)) {
          if (a.effectStyleId && a.effectStyleId !== figma.mixed) {
            plan.underStyle++;
          } else {
            const list = a.effects;
            for (let i = 0; i < list.length; i++) {
              const e = list[i];
              if (e.type !== "DROP_SHADOW" && e.type !== "INNER_SHADOW") continue;
              if (e.visible === false || !e.color) continue;
              if (boundColourId(e)) {
                plan.alreadyBound++;
                continue;
              }
              const alpha = typeof e.color.a === "number" ? e.color.a : 1;
              const tok = await planColourBind(n, "effect", e.color, alpha, plan);
              if (tok) plan.binds.push({ nodeId: n.id, nodeName: n.name, slot: "effects", index: i, key: colourKey(e.color, alpha), tokId: tok.id, token: tok.n });
            }
          }
        }
        if (inInstance && plan.binds.length > bindsBefore) plan.inInstance++;
      }
      async function stylesFix() {
        resetStylesCaches();
        const scope = collectStylesScope();
        if (!scope.nodes.length) {
          sendStatus("Nothing in scope \u2014 select something or open a page with layers", "error");
          return;
        }
        stylesAnnounce(scope.nodes.length, "Fix \u2014 reading");
        const catalogue = await buildColourCatalogue();
        if (!catalogue.size) {
          sendStatus("Nothing to bind \xB7 no colour variables in this file yet", "");
          return;
        }
        const plan = {
          tokens: catalogue.index,
          binds: [],
          unmatched: /* @__PURE__ */ new Map(),
          ambiguous: [],
          scopeSkipped: 0,
          alreadyBound: 0,
          underStyle: 0,
          verifyFailed: 0,
          lookupFailed: 0,
          mixedText: 0,
          scanned: scope.nodes.length,
          inInstance: 0,
          locked: scope.locked,
          remote: scope.remote,
          scopeLabel: scope.label
        };
        for (let i = 0; i < scope.nodes.length; i++) {
          const n = scope.nodes[i];
          try {
            await fixScanNode(n, scope.inInstance.has(n.id), plan);
          } catch (_e) {
          }
          if (i % 300 === 299) await stylesYield();
        }
        let unmatched = 0;
        plan.unmatched.forEach((n) => {
          unmatched += n;
        });
        if (!plan.binds.length) {
          let none = "Nothing to bind";
          if (unmatched) none += ` \xB7 ${plural(unmatched, "colour", "colours")} had no token`;
          sendStatus(none, "");
          return;
        }
        await stylesBeginWrite("Booster \xB7 Styles Fix \u2014 before");
        const touched = /* @__PURE__ */ new Set();
        const themed = /* @__PURE__ */ new Set();
        let skipped = 0;
        for (let i = 0; i < plan.binds.length; i++) {
          const b = plan.binds[i];
          try {
            const node = await figma.getNodeByIdAsync(b.nodeId);
            if (!node || node.removed || !("type" in node)) {
              skipped++;
              continue;
            }
            const n = node;
            if (!stylesWritable(n)) {
              skipped++;
              continue;
            }
            const a = n;
            const list = a[b.slot];
            if (!Array.isArray(list)) {
              skipped++;
              continue;
            }
            const v = await stylesVarById(b.tokId);
            if (!v) {
              skipped++;
              continue;
            }
            const copy = list.slice();
            if (b.slot === "effects") {
              const e = copy[b.index];
              if (!e || !e.color || boundColourId(e) || colourKey(e.color, typeof e.color.a === "number" ? e.color.a : 1) !== b.key) {
                skipped++;
                continue;
              }
              copy[b.index] = figma.variables.setBoundVariableForEffect(e, "color", v);
              a.effects = copy;
            } else {
              const p = copy[b.index];
              if (!p || p.type !== "SOLID" || boundColourId(p) || colourKey(p.color, typeof p.opacity === "number" ? p.opacity : 1) !== b.key) {
                skipped++;
                continue;
              }
              copy[b.index] = figma.variables.setBoundVariableForPaint(p, "color", v);
              a[b.slot] = copy;
            }
            touched.add(b.nodeId);
            if (await variableIsThemed(v.id, 0)) themed.add(b.nodeId);
          } catch (_e) {
            skipped++;
          }
          if (i % 100 === 99) await stylesYield();
        }
        figma.commitUndo();
        if (!touched.size) {
          sendStatus("Nothing to bind", "");
          return;
        }
        let line = `Bound ${plural(touched.size, "layer", "layers")}`;
        if (unmatched) line += ` \xB7 ${plural(unmatched, "colour", "colours")} had no token`;
        if (themed.size) line += ` \xB7 ${themed.size} now theme-dependent`;
        if (skipped) line += ` \xB7 ${skipped} skipped`;
        sendStatus(line, "success");
      }
      var pendingBgSync = null;
      var bgSyncQueue = [];
      var bgSyncChanged = [];
      var bgSyncFailed = 0;
      function opaqueBaseFillIndex(node) {
        if (node.type === "TEXT" || !("fills" in node)) return -1;
        const fills = node.fills;
        if (fills === figma.mixed) return -1;
        return fills.findIndex((paint) => {
          var _a;
          return paint.type === "SOLID" && paint.visible !== false && ((_a = paint.opacity) != null ? _a : 1) === 1;
        });
      }
      function bgTargetFor(node, requireLayered) {
        const fillIndex = opaqueBaseFillIndex(node);
        if (fillIndex < 0) return null;
        const fills = node.fills;
        if (fills === figma.mixed) return null;
        if (requireLayered && fills.length < 2) return null;
        const box = node.absoluteBoundingBox;
        if (!box) return null;
        return {
          node,
          id: node.id,
          center: { x: box.x + box.width / 2, y: box.y + box.height / 2 },
          fillIndex
        };
      }
      function collectBgTargets(selection) {
        const targets = [];
        for (const node of selection) {
          const ownTarget = bgTargetFor(node, false);
          if (ownTarget) {
            targets.push(ownTarget);
            continue;
          }
          const nested = [];
          const walk = (current, depth) => {
            if (depth > 6 || !("children" in current)) return;
            for (const child of current.children) {
              if (child.type === "TEXT" || child.visible === false) continue;
              const nestedTarget = bgTargetFor(child, true);
              if (nestedTarget) nested.push(nestedTarget);
              walk(child, depth + 1);
            }
          };
          walk(node, 0);
          targets.push(...nested);
        }
        return [...new Map(targets.map((target) => [target.id, target])).values()];
      }
      function bgTargetChunks(targets) {
        const sorted = [...targets].sort((a, b) => a.center.y - b.center.y || a.center.x - b.center.x);
        const chunks = [];
        const bounds = /* @__PURE__ */ new Map();
        for (const target of sorted) {
          let placed = false;
          for (const chunk of chunks) {
            const box = bounds.get(chunk);
            const next = {
              minX: Math.min(box.minX, target.center.x),
              minY: Math.min(box.minY, target.center.y),
              maxX: Math.max(box.maxX, target.center.x),
              maxY: Math.max(box.maxY, target.center.y)
            };
            if (chunk.length < 50 && next.maxX - next.minX <= 512 && next.maxY - next.minY <= 512) {
              chunk.push(target);
              bounds.set(chunk, next);
              placed = true;
              break;
            }
          }
          if (!placed) {
            const chunk = [target];
            chunks.push(chunk);
            bounds.set(chunk, { minX: target.center.x, minY: target.center.y, maxX: target.center.x, maxY: target.center.y });
          }
        }
        return chunks;
      }
      async function processNextBgJob() {
        if (pendingBgSync) return;
        const job = bgSyncQueue.shift();
        if (!job) return;
        const targets = job.targets;
        const minX = Math.floor(Math.min(...targets.map((target) => target.center.x)) - 8);
        const minY = Math.floor(Math.min(...targets.map((target) => target.center.y)) - 8);
        const maxX = Math.ceil(Math.max(...targets.map((target) => target.center.x)) + 8);
        const maxY = Math.ceil(Math.max(...targets.map((target) => target.center.y)) + 8);
        const probe = figma.createFrame();
        probe.name = "[booster] bg sample";
        probe.x = minX;
        probe.y = minY;
        probe.resize(Math.max(1, maxX - minX), Math.max(1, maxY - minY));
        probe.fills = [];
        probe.strokes = [];
        probe.clipsContent = false;
        figma.currentPage.appendChild(probe);
        const hidden = [...new Map(targets.map((target) => [target.node.id, target.node])).values()].filter((node) => node.visible !== false);
        const requestId = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
        pendingBgSync = { requestId, targets, hidden };
        try {
          hidden.forEach((node) => {
            node.visible = false;
          });
          const bytes = await probe.exportAsync({ format: "PNG", contentsOnly: false, useAbsoluteBounds: true });
          figma.ui.postMessage({
            type: "start-bg-sample",
            requestId,
            imageBase64: figma.base64Encode(bytes),
            originX: minX,
            originY: minY,
            scale: 1,
            points: targets.map((target) => ({ id: target.id, x: target.center.x, y: target.center.y }))
          });
        } catch (error) {
          pendingBgSync = null;
          bgSyncQueue = [];
          hidden.forEach((node) => {
            node.visible = true;
          });
          sendStatus("BG \u2014 " + (error instanceof Error ? error.message : String(error)), "error", false, true);
        } finally {
          try {
            probe.remove();
          } catch (_e) {
          }
        }
      }
      async function startSyncBackground() {
        if (pendingBgSync || bgSyncQueue.length) {
          sendStatus("BG \u2014 wait for the current sampling to finish", "error");
          return;
        }
        const selection = figma.currentPage.selection;
        if (!selection.length) {
          sendStatus("BG \u2014 select a button, block, or a container with layered blocks", "error");
          return;
        }
        const targets = collectBgTargets(selection);
        if (!targets.length) {
          sendStatus("BG \u2014 no layered button/block with a fully opaque solid base fill", "error", false, true);
          return;
        }
        bgSyncQueue = bgTargetChunks(targets).map((chunk) => ({ targets: chunk }));
        bgSyncChanged = [];
        bgSyncFailed = 0;
        sendStatus("BG \u2014 sampling " + targets.length + " block(s)\u2026", "", true);
        await processNextBgJob();
      }
      function finishSyncBackground(error, pixels) {
        const pending = pendingBgSync;
        pendingBgSync = null;
        if (!pending) return;
        pending.hidden.forEach((node) => {
          try {
            node.visible = true;
          } catch (_e) {
          }
        });
        if (error) {
          bgSyncQueue = [];
          bgSyncChanged = [];
          bgSyncFailed = 0;
          sendStatus("BG \u2014 " + error, "error", false, true);
          return;
        }
        const byId = new Map((pixels || []).map((pixel) => [pixel.id, pixel]));
        for (const target of pending.targets) {
          const pixel = byId.get(target.id);
          if (!pixel || pixel.a === 0) {
            bgSyncFailed++;
            continue;
          }
          const fills = target.node.fills;
          if (fills === figma.mixed) {
            bgSyncFailed++;
            continue;
          }
          const nextFills = fills.slice();
          const previousPaint = nextFills[target.fillIndex];
          const previous = previousPaint.color ? rgbToHex(previousPaint.color) : "unknown";
          const base = {
            type: "SOLID",
            color: { r: pixel.r / 255, g: pixel.g / 255, b: pixel.b / 255 },
            opacity: previousPaint.opacity,
            visible: previousPaint.visible,
            blendMode: previousPaint.blendMode
          };
          nextFills[target.fillIndex] = base;
          target.node.fills = nextFills;
          bgSyncChanged.push(target.node.name + ": " + previous + " \u2192 " + rgbToHex(base.color));
        }
        if (bgSyncQueue.length) {
          void processNextBgJob();
          return;
        }
        const changed = bgSyncChanged;
        const failed = bgSyncFailed;
        bgSyncChanged = [];
        bgSyncFailed = 0;
        if (!changed.length) {
          sendStatus("BG \u2014 no opaque background found under the selected objects", "error", false, true);
          return;
        }
        const summary = changed.length === 1 ? changed[0] : changed.length + " base colours updated";
        sendStatus("BG \u2014 " + summary + (failed ? " \xB7 " + failed + " skipped" : ""), failed ? "" : "success");
      }
      figma.ui.onmessage = async (msg) => {
        switch (msg.type) {
          case "sync-background":
            await startSyncBackground();
            break;
          case "bg-sample-result":
            finishSyncBackground(void 0, msg.pixels);
            break;
          case "bg-sample-error":
            finishSyncBackground(msg.error || "pixel sampling failed");
            break;
          case "get-mcp-settings": {
            const saved = await figma.clientStorage.getAsync("mcpSettings") || {};
            figma.ui.postMessage({
              type: "mcp-settings",
              enabled: !!saved.enabled,
              channel: saved.channel || "",
              mode: saved.mode === "edit" ? "edit" : "read",
              pet: typeof saved.pet === "string" ? saved.pet : "auto",
              termToken: typeof saved.termToken === "string" ? saved.termToken : "",
              termW: Number(saved.termW) || 0,
              termH: Number(saved.termH) || 0,
              port: 3055
            });
            break;
          }
          case "save-mcp-settings": {
            const m = msg;
            await figma.clientStorage.setAsync("mcpSettings", {
              enabled: !!m.enabled,
              channel: String(m.channel || ""),
              mode: m.mode === "edit" ? "edit" : "read",
              pet: ["auto", "claude", "deepseek", "kimi", "qwen", "chatgpt"].includes(m.pet) ? m.pet : "auto",
              // The Claude terminal: the relay's token for this plugin and the window size.
              termToken: /^[a-f0-9]{64}$/.test(String(m.termToken || "")) ? String(m.termToken) : "",
              termW: Math.min(1600, Math.max(0, Math.round(Number(m.termW) || 0))),
              termH: Math.min(1200, Math.max(0, Math.round(Number(m.termH) || 0)))
            });
            break;
          }
          case "get-mcp-context": {
            figma.ui.postMessage({ type: "mcp-context", fileKey: figma.fileKey || null, fileName: figma.root.name });
            break;
          }
          case "execute-command": {
            const m = msg;
            if (m.targetFileKey && m.targetFileKey !== figma.fileKey) return;
            try {
              const result = m.command === "booster_run_script" ? await runRecipe(m.params && m.params.script) : await executeMcpCommand(m.command, m.params);
              figma.ui.postMessage({ type: "command-result", id: m.id, result });
            } catch (error) {
              figma.ui.postMessage({
                type: "command-error",
                id: m.id,
                error: error instanceof Error ? error.message : String(error)
              });
            }
            break;
          }
          case "run-audit":
            await runAudit();
            break;
          case "run-audit-fix":
            await runAuditFix();
            break;
          case "audit-fix-radius":
            await runAuditFixRadius();
            break;
          // Токен для комментариев: лежит в clientStorage этой машины, в файл не пишется.
          case "save-figma-token": {
            const raw = String(msg.token || "");
            const t = cleanToken(raw);
            if (!t) {
              await figma.clientStorage.deleteAsync("figmaToken");
              figma.ui.postMessage({ type: "figma-token", has: false });
              sendStatus("Figma token cleared", "success");
              break;
            }
            const dropped = raw.trim().length - t.length;
            if (t.length < 20) {
              sendStatus("That does not look like a Figma token \u2014 it is too short", "error");
              break;
            }
            await figma.clientStorage.setAsync("figmaToken", t);
            figma.ui.postMessage({ type: "figma-token", has: true });
            sendStatus(dropped > 0 ? "Figma token saved \xB7 cleaned " + dropped + " stray character" + (dropped > 1 ? "s" : "") : "Figma token saved", "success");
            break;
          }
          // Интерфейс подтвердил, что посылка дошла. Без этого непонятно, где обрыв:
          // главный поток отправил и забыл, подтверждения не было.
          // Первый проход уборки: посчитали, но ничего не удалили.
          case "spell-result": {
            const m = msg;
            if (spellPending) spellPending(m.bad || []);
            if (m.error) console.log("spell-result error:", m.error);
            break;
          }
          case "clean-found": {
            const m = msg;
            if (!m.count) {
              cleanArmed = false;
              sendStatus("Comments \u2014 no audit comments in this file", "success");
              break;
            }
            cleanArmed = true;
            const kept = m.skipped ? ` \xB7 ${m.skipped} kept, someone replied to them` : "";
            const skill = m.fromSkill ? ` \xB7 ${m.fromSkill} of them from the checklist script` : "";
            sendStatus(`Comments \u2014 ${plural(m.count, "audit comment", "audit comments")} found${skill}${kept} \xB7 press Clean again to delete`, "");
            break;
          }
          case "clean-done": {
            const m = msg;
            cleanArmed = false;
            if (m.error) {
              sendStatus("Comments \u2014 " + m.error, "error", false, true);
              break;
            }
            const bits = [];
            if (m.deleted) bits.push(m.deleted + " deleted");
            if (m.skipped) bits.push(m.skipped + " kept, someone replied to them");
            if (m.failed) bits.push(m.failed + " failed" + (m.why ? " (" + m.why + ")" : ""));
            sendStatus(
              "Comments \u2014 " + (bits.length ? bits.join(" \xB7 ") : "nothing to delete"),
              m.failed ? "error" : m.deleted ? "success" : "",
              false,
              !!m.failed
            );
            break;
          }
          case "clean-comments":
            await requestCommentCleanup();
            break;
          case "comments-ack":
            console.log("comments-ack:", msg.count);
            break;
          // Интерфейс отчитался, чем кончился постинг комментариев.
          case "comments-done": {
            const m = msg;
            if (m.error) {
              sendStatus("Comments \u2014 " + m.error, "error");
              break;
            }
            const bits = [];
            if (m.posted) bits.push(plural(m.posted, "comment", "comments") + " posted");
            if (m.duplicates) bits.push(m.duplicates + " already commented");
            if (m.capped) bits.push(m.capped + " over the per-run cap");
            if (m.left) bits.push(m.left + " not sent");
            if (m.failed) bits.push(m.failed + " failed" + (m.why ? " (" + m.why + ")" : ""));
            const commentsFailed = !!(m.failed || m.left || m.error);
            sendStatus(
              "Comments \u2014 " + (bits.length ? bits.join(" \xB7 ") : "nothing to add"),
              commentsFailed ? "error" : m.posted ? "success" : "",
              false,
              commentsFailed
            );
            break;
          }
          // The project set: toolbar functions and shown / hidden buttons stored in this Figma file.
          case "get-project": {
            let project = null;
            try {
              project = JSON.parse(figma.root.getPluginData("boosterProject") || "null");
            } catch (_e) {
              project = null;
            }
            figma.ui.postMessage({ type: "project", project });
            break;
          }
          case "save-project": {
            const raw = JSON.stringify(msg.project || {});
            if (raw.length > 1e5) {
              sendStatus("This file's function set is over 100 KB \u2014 not saved", "error");
              break;
            }
            figma.root.setPluginData("boosterProject", raw);
            break;
          }
          // A short description of the selection for a task the person gives the agent.
          case "fill-names":
          case "fill-numbers":
          case "fill-prices":
          case "fill-dates":
          case "fill-emails":
          case "fill-text":
            await fillTexts(String(msg.type).slice(5));
            break;
          case "ds-detached":
            await dsDetached();
            break;
          case "ds-unused":
            await dsUnused();
            break;
          case "figma-context-watch":
            contextWatch = !!msg.on;
            if (contextWatch) sendFigmaContext();
            break;
          case "get-figma-context":
            sendFigmaContext();
            break;
          case "get-selection-brief": {
            const nodes = figma.currentPage.selection.slice(0, 50).map((n) => ({
              id: n.id,
              name: n.name,
              type: n.type,
              width: Math.round(n.width),
              height: Math.round(n.height)
            }));
            figma.ui.postMessage({ type: "selection-brief", nodes, page: figma.currentPage.name });
            break;
          }
          // Activity log → select the layers a command touched (on their page) and zoom to them.
          case "focus-nodes": {
            const ids = Array.isArray(msg.ids) ? msg.ids.slice(0, 50) : [];
            const found = [];
            for (const id of ids) {
              const n = await figma.getNodeByIdAsync(String(id));
              if (n && !n.removed && "visible" in n) found.push(n);
            }
            if (!found.length) {
              sendStatus("Those layers no longer exist", "error");
              break;
            }
            let page = found[0].parent;
            while (page && page.type !== "PAGE") page = page.parent;
            if (page && page.id !== figma.currentPage.id) await figma.setCurrentPageAsync(page);
            const here = found.filter((n) => {
              let p = n.parent;
              while (p && p.type !== "PAGE") p = p.parent;
              return p && p.id === figma.currentPage.id;
            });
            figma.currentPage.selection = here;
            figma.viewport.scrollAndZoomIntoView(here);
            break;
          }
          case "get-ui-flags":
            figma.ui.postMessage({ type: "ui-flags", flags: await figma.clientStorage.getAsync("uiFlags") || {} });
            break;
          case "set-ui-flag": {
            const flags = await figma.clientStorage.getAsync("uiFlags") || {};
            const k = String(msg.key || "");
            if (/^[a-zA-Z]{1,32}$/.test(k)) {
              flags[k] = !!msg.value;
              await figma.clientStorage.setAsync("uiFlags", flags);
            }
            break;
          }
          case "get-figma-token":
            figma.ui.postMessage({ type: "figma-token", has: !!await auditToken() });
            break;
          case "styles-delete":
            await stylesDelete();
            break;
          case "styles-fix":
            await stylesFix();
            break;
          case "wrap-selection":
            await wrapToNewSelection(true);
            break;
          case "wrap-selection-light":
            await wrapToNewSelection(false);
            break;
          case "align-sections":
            await alignSections();
            break;
          case "expand-section":
            await expandSectionGrow("right");
            break;
          case "expand-section-left":
            await expandSectionGrow("left");
            break;
          case "replace-instance":
            await replaceWithInstance();
            break;
          case "find-similar":
            await findSimilar();
            break;
          case "toggle-dev-status":
            await toggleDevStatus();
            break;
          case "move-to-zero": {
            const sel = figma.currentPage.selection;
            if (sel.length === 1) {
              sel[0].x = 0;
              sel[0].y = 0;
            }
            break;
          }
          case "fix-selection":
            await fixSelection(true);
            break;
          case "fix-selection-light":
            await fixSelection(false);
            break;
          case "create-art-block":
            await createArtBlock();
            break;
          case "frame-border":
            await frameWithBorder();
            break;
          case "frame-540":
            await frame540();
            break;
          case "grid-layout":
            await gridLayout();
            break;
          case "make-component":
            await makeComponents();
            break;
          case "custom-absolute":
            await customIgnoreAutoLayout();
            break;
          case "slice-267":
            await scaleSelection267();
            break;
          case "create-component-from-objects":
            await createComponentFromObjects();
            break;
          case "pick-target":
            await pickTarget();
            break;
          case "attach-to-target":
            await attachToTarget();
            break;
          case "bulk-swap-to-target":
            await bulkSwapToTarget();
            break;
          case "custom-fn":
            await runCustomFn(msg.fn, msg.script);
            break;
          case "get-custom": {
            const custom = await figma.clientStorage.getAsync("customTools") || null;
            figma.ui.postMessage({ type: "custom", custom });
            break;
          }
          case "save-custom":
            await figma.clientStorage.setAsync("customTools", msg.custom);
            break;
          case "get-removed": {
            const removed = await figma.clientStorage.getAsync("removedTools") || null;
            const seed = await figma.clientStorage.getAsync("hiddenSeed") || 0;
            figma.ui.postMessage({ type: "removed", removed, seed });
            break;
          }
          case "save-removed":
            await figma.clientStorage.setAsync("removedTools", msg.removed);
            if (msg.seed) await figma.clientStorage.setAsync("hiddenSeed", msg.seed);
            break;
          case "notify":
            figma.notify(msg.text, msg.error ? { error: true } : void 0);
            break;
          case "get-order": {
            const order = await figma.clientStorage.getAsync("toolOrder") || null;
            console.log("get-order:", order);
            figma.ui.postMessage({ type: "order", order });
            break;
          }
          case "save-order":
            await figma.clientStorage.setAsync("toolOrder", msg.order);
            break;
          case "get-theme": {
            const light = await figma.clientStorage.getAsync("lightTheme") || false;
            console.log("get-theme:", light);
            figma.ui.postMessage({ type: "theme", light });
            break;
          }
          case "save-theme":
            await figma.clientStorage.setAsync("lightTheme", msg.light);
            break;
          case "get-wf": {
            const wf = await figma.clientStorage.getAsync("wfTheme");
            figma.ui.postMessage({ type: "wf", on: wf == null ? true : wf });
            break;
          }
          case "save-wf":
            await figma.clientStorage.setAsync("wfTheme", msg.on);
            break;
          case "reset-all":
            await figma.clientStorage.deleteAsync("uiPos");
            await figma.clientStorage.deleteAsync("lightTheme");
            await figma.clientStorage.deleteAsync("toolOrder");
            await figma.clientStorage.deleteAsync("customTools");
            await figma.clientStorage.deleteAsync("removedTools");
            await figma.clientStorage.deleteAsync("wfTheme");
            await figma.clientStorage.deleteAsync("masterTarget");
            await figma.clientStorage.deleteAsync("mcpSettings");
            await figma.clientStorage.deleteAsync("figmaToken");
            await figma.clientStorage.deleteAsync("uiFlags");
            uiPos = "center";
            figma.ui.postMessage({ type: "pos", pos: uiPos });
            figma.ui.postMessage({ type: "theme", light: false });
            figma.ui.postMessage({ type: "order", order: null });
            figma.ui.postMessage({ type: "custom", custom: null });
            figma.ui.postMessage({ type: "removed", removed: null });
            figma.ui.postMessage({ type: "wf", on: true });
            figma.ui.postMessage({ type: "mcp-settings", enabled: false, channel: "", port: 3055 });
            repositionUI(uiPos);
            figma.ui.postMessage({ type: "figma-token", has: false });
            figma.ui.postMessage({ type: "ui-flags", flags: {} });
            figma.notify("Settings reset to default");
            break;
          case "set-pos":
            uiPos = msg.pos || "center";
            await figma.clientStorage.setAsync("uiPos", uiPos);
            repositionUI(uiPos);
            break;
          case "resize": {
            const w = msg.width, h = msg.height;
            if (w != null && w > 0) lastW = Math.round(w);
            if (h != null && h > 0) lastH = Math.round(h);
            lastW = Math.max(lastW || 1, 1);
            lastH = Math.max(lastH || 1, 1);
            figma.ui.resize(lastW, lastH);
            repositionUI(uiPos);
            break;
          }
          case "run-translation": {
            const textNodes = findTranslatableTextNodes(figma.currentPage.selection).filter((n) => /[A-Za-zÀ-￿]/.test(n.characters));
            if (textNodes.length === 0) {
              sendStatus("No visible, unlocked text layers", "error");
              break;
            }
            const payload = textNodes.map((n) => ({ id: n.id, text: n.characters }));
            figma.ui.postMessage({
              type: "start-api-call",
              payload,
              target: msg.target
            });
            break;
          }
          case "apply-data": {
            try {
              const results = msg.results;
              for (const item of results) {
                const node = await figma.getNodeByIdAsync(item.id);
                if (node && node.type === "TEXT" && !node.locked) {
                  await replaceTextKeepingStyles(node, item.translatedText);
                }
              }
              figma.ui.postMessage({ type: "apply-data-success" });
              sendStatus(`${results.length} texts translated`, "success");
            } catch (_e) {
              figma.ui.postMessage({ type: "translate-error" });
              sendStatus("Translation apply error", "error");
            }
            break;
          }
        }
      };
    }
  });
  require_code();
})();
