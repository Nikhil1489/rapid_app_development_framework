/**
 * Silver Bullet - Global Configuration
 */
let config = {
    hotReload: true,
    hotReloadPort: 35729, // Standard LiveReload port
    hotReloadPath: '/livereload',
    useTailwind: true,
    theme: {}
};
/**
 * Get current configuration
 * @returns
 */
const getConfig = () => config;

/**
 * Silver Bullet - Development Tools (Hot Reload)
 */
function initHotReload() {
    const config = getConfig();
    // Detect if we are in a browser environment
    if (typeof window === 'undefined' || typeof WebSocket === 'undefined')
        return;
    // Only attempt hot reload in development environment
    const isDevelopment = window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1';
    if (!isDevelopment)
        return;
    let socket = null;
    let retryCount = 0;
    let retryTimeoutId = null;
    const MAX_RETRIES = 5; // Maximum retry attempts
    const BASE_DELAY = 1000; // Base delay for exponential backoff (1 second)
    const MAX_DELAY = 30000; // Maximum retry delay (30 seconds)
    /**
     * Clean up WebSocket connection and clear any pending retries
     */
    const cleanup = () => {
        if (socket) {
            socket.onopen = null;
            socket.onmessage = null;
            socket.onerror = null;
            socket.onclose = null;
            if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) {
                socket.close();
            }
            socket = null;
        }
        if (retryTimeoutId !== null) {
            clearTimeout(retryTimeoutId);
            retryTimeoutId = null;
        }
    };
    /**
     * Establish WebSocket connection with exponential backoff retry logic
     */
    const connect = () => {
        // Stop retrying after max attempts
        if (retryCount >= MAX_RETRIES) {
            console.warn('[Hot Reload] Max retry attempts reached. Hot reload disabled.');
            return;
        }
        // Clean up any existing connection
        cleanup();
        try {
            // Use configuration values for WebSocket connection
            const wsUrl = `ws://${window.location.hostname}:${config.hotReloadPort}${config.hotReloadPath}`;
            socket = new WebSocket(wsUrl);
            socket.onopen = () => {
                retryCount = 0; // Reset retry count on successful connection
                // Send handshake message to LiveReload server
                if (socket && socket.readyState === WebSocket.OPEN) {
                    socket.send(JSON.stringify({
                        command: 'hello',
                        protocols: ['http://livereload.com/protocols/official-7']
                    }));
                }
            };
            socket.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    // Handle reload command from LiveReload server
                    if (data && data.command === 'reload') {
                        window.location.reload();
                    }
                }
                catch (parseError) {
                    // Silently ignore malformed messages
                }
            };
            socket.onerror = () => {
                // Suppress error output to reduce console noise
            };
            socket.onclose = () => {
                socket = null;
                retryCount++;
                // Calculate exponential backoff delay
                const delay = Math.min(BASE_DELAY * Math.pow(2, retryCount - 1), MAX_DELAY);
                // Schedule reconnection attempt
                retryTimeoutId = window.setTimeout(connect, delay);
            };
        }
        catch (error) {
            // Handle WebSocket construction errors
            retryCount++;
            const delay = Math.min(BASE_DELAY * Math.pow(2, retryCount - 1), MAX_DELAY);
            retryTimeoutId = window.setTimeout(connect, delay);
        }
    };
    // Clean up on page unload
    window.addEventListener('beforeunload', cleanup);
    // Start the connection
    connect();
}

/**
 * Silver Bullet - Style Initialization (Tailwind Integration)
 */
/**
 * Injects Tailwind CSS CDN and applies the framework design system.
 */
function initStyles() {
    const config = getConfig();
    if (typeof document === 'undefined')
        return;
    // 0. Inject immediate loader to prevent blank screen
    injectLoader();
    // 1. Inject Tailwind CDN if not already present
    if (!document.querySelector('script[src*="tailwindcss.com"]')) {
        const script = document.createElement('script');
        script.src = 'https://cdn.tailwindcss.com?plugins=typography';
        document.head.appendChild(script);
        // Wait for Tailwind to be ready before applying config
        script.onload = () => {
            applyTailwindConfig(config.theme);
        };
    }
    else {
        // Tailwind already exists, just apply/update config
        applyTailwindConfig(config.theme);
    }
}
/**
 * Injects a branded loader into the #app container to prevent FOUC.
 */
function injectLoader() {
    if (typeof document === 'undefined')
        return;
    const app = document.getElementById('app');
    if (!app || app.innerHTML.trim() !== '')
        return;
    const loader = document.createElement('div');
    loader.id = 'sb-loader';
    loader.style.cssText = `
        position: fixed;
        inset: 0;
        background: #fff;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        transition: opacity 0.5s ease;
        font-family: 'Inter', sans-serif;
    `;
    loader.innerHTML = `
        <div class="sb-spinner-container" style="position: relative; width: 64px; height: 64px;">
            <div style="position: absolute; inset: 0; border: 4px solid #3B82F6; border-radius: 50%; opacity: 0.2;"></div>
            <div style="position: absolute; inset: 0; border: 4px solid transparent; border-top-color: #3B82F6; border-radius: 50%; animation: sb-spin 1s cubic-bezier(0.5, 0, 0.5, 1) infinite;"></div>
            <div style="position: absolute; inset: 12px; border: 4px solid transparent; border-bottom-color: #10B981; border-radius: 50%; animation: sb-spin 1.5s reverse linear infinite; opacity: 0.6;"></div>
        </div>
        <div style="margin-top: 24px; color: #1e293b; font-size: 16px; font-weight: 800; tracking: -0.025em; text-transform: uppercase; letter-spacing: 0.1em;">Silver Bullet</div>
        <div style="margin-top: 4px; color: #94a3b8; font-size: 12px; font-weight: 500;">Initializing Framework...</div>
        <style>
            @keyframes sb-spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        </style>
    `;
    app.appendChild(loader);
}
let revealed = false;
/**
 * Robustly reveals the application after ensuring styles are ready.
 * Uses a hidden sentinel element to verify Tailwind processing.
 */
async function revealApp() {
    if (typeof document === 'undefined' || revealed)
        return;
    const app = document.getElementById('app');
    if (!app)
        return;
    // 1. Ensure a sentinel exists to check for Tailwind processing + Custom Config
    let sentinel = document.getElementById('sb-sentinel');
    if (!sentinel) {
        sentinel = document.createElement('div');
        sentinel.id = 'sb-sentinel';
        sentinel.className = 'text-silver-bullet-primary absolute invisible pointer-events-none opacity-0';
        document.body.appendChild(sentinel);
    }
    // 2. Poll until the sentinel reflects CUSTOM Tailwind styles
    const stylesReady = await waitForStyles(sentinel);
    if (stylesReady) {
        revealed = true;
        const loader = document.getElementById('sb-loader');
        // Final frame deferral for layout stability
        requestAnimationFrame(() => {
            if (loader)
                loader.style.opacity = '0';
            // Reveal app
            app.style.visibility = 'visible';
            app.style.opacity = '1';
            app.style.transition = 'opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
            // Final cleanup
            setTimeout(() => {
                if (loader && loader.parentNode)
                    loader.parentNode.removeChild(loader);
                if (sentinel && sentinel.parentNode)
                    sentinel.parentNode.removeChild(sentinel);
            }, 700);
        });
    }
}
/**
 * Polls an element until its computed styles reflect the expected Tailwind values.
 */
function waitForStyles(el, timeout = 2500) {
    const start = Date.now();
    return new Promise((resolve) => {
        const check = () => {
            const style = window.getComputedStyle(el);
            const color = style.color;
            // resilient check for rgb(59, 130, 246)
            const isCustomColorReady = color.includes('59, 130, 246');
            if (isCustomColorReady || (Date.now() - start > timeout)) {
                if (Date.now() - start > timeout) {
                    console.warn('[Silver Bullet] UI Reveal triggered by timeout.');
                }
                resolve(true);
            }
            else {
                requestAnimationFrame(check);
            }
        };
        check();
    });
}
function applyTailwindConfig(userTheme = {}) {
    if (typeof window === 'undefined')
        return;
    const win = window;
    win.tailwind = win.tailwind || {};
    win.tailwind.config = {
        theme: {
            extend: {
                colors: {
                    'silver-bullet': {
                        primary: '#3B82F6', // Blue 500
                        secondary: '#10B981', // Emerald 500
                        danger: '#EF4444', // Red 500
                        surface: '#F8FAFC', // Slate 50
                        ...(userTheme.colors || {})
                    }
                },
                fontFamily: {
                    sans: ['Inter', 'sans-serif'],
                    ...(userTheme.fontFamily || {})
                },
                ...userTheme
            }
        }
    };
}

var DOCUMENT_FRAGMENT_NODE = 11;

function morphAttrs(fromNode, toNode) {
    var toNodeAttrs = toNode.attributes;
    var attr;
    var attrName;
    var attrNamespaceURI;
    var attrValue;
    var fromValue;

    // document-fragments dont have attributes so lets not do anything
    if (toNode.nodeType === DOCUMENT_FRAGMENT_NODE || fromNode.nodeType === DOCUMENT_FRAGMENT_NODE) {
      return;
    }

    // update attributes on original DOM element
    for (var i = toNodeAttrs.length - 1; i >= 0; i--) {
        attr = toNodeAttrs[i];
        attrName = attr.name;
        attrNamespaceURI = attr.namespaceURI;
        attrValue = attr.value;

        if (attrNamespaceURI) {
            attrName = attr.localName || attrName;
            fromValue = fromNode.getAttributeNS(attrNamespaceURI, attrName);

            if (fromValue !== attrValue) {
                if (attr.prefix === 'xmlns'){
                    attrName = attr.name; // It's not allowed to set an attribute with the XMLNS namespace without specifying the `xmlns` prefix
                }
                fromNode.setAttributeNS(attrNamespaceURI, attrName, attrValue);
            }
        } else {
            fromValue = fromNode.getAttribute(attrName);

            if (fromValue !== attrValue) {
                fromNode.setAttribute(attrName, attrValue);
            }
        }
    }

    // Remove any extra attributes found on the original DOM element that
    // weren't found on the target element.
    var fromNodeAttrs = fromNode.attributes;

    for (var d = fromNodeAttrs.length - 1; d >= 0; d--) {
        attr = fromNodeAttrs[d];
        attrName = attr.name;
        attrNamespaceURI = attr.namespaceURI;

        if (attrNamespaceURI) {
            attrName = attr.localName || attrName;

            if (!toNode.hasAttributeNS(attrNamespaceURI, attrName)) {
                fromNode.removeAttributeNS(attrNamespaceURI, attrName);
            }
        } else {
            if (!toNode.hasAttribute(attrName)) {
                fromNode.removeAttribute(attrName);
            }
        }
    }
}

var range; // Create a range object for efficently rendering strings to elements.
var NS_XHTML = 'http://www.w3.org/1999/xhtml';

var doc = typeof document === 'undefined' ? undefined : document;
var HAS_TEMPLATE_SUPPORT = !!doc && 'content' in doc.createElement('template');
var HAS_RANGE_SUPPORT = !!doc && doc.createRange && 'createContextualFragment' in doc.createRange();

function createFragmentFromTemplate(str) {
    var template = doc.createElement('template');
    template.innerHTML = str;
    return template.content.childNodes[0];
}

function createFragmentFromRange(str) {
    if (!range) {
        range = doc.createRange();
        range.selectNode(doc.body);
    }

    var fragment = range.createContextualFragment(str);
    return fragment.childNodes[0];
}

function createFragmentFromWrap(str) {
    var fragment = doc.createElement('body');
    fragment.innerHTML = str;
    return fragment.childNodes[0];
}

/**
 * This is about the same
 * var html = new DOMParser().parseFromString(str, 'text/html');
 * return html.body.firstChild;
 *
 * @method toElement
 * @param {String} str
 */
function toElement(str) {
    str = str.trim();
    if (HAS_TEMPLATE_SUPPORT) {
      // avoid restrictions on content for things like `<tr><th>Hi</th></tr>` which
      // createContextualFragment doesn't support
      // <template> support not available in IE
      return createFragmentFromTemplate(str);
    } else if (HAS_RANGE_SUPPORT) {
      return createFragmentFromRange(str);
    }

    return createFragmentFromWrap(str);
}

/**
 * Returns true if two node's names are the same.
 *
 * NOTE: We don't bother checking `namespaceURI` because you will never find two HTML elements with the same
 *       nodeName and different namespace URIs.
 *
 * @param {Element} a
 * @param {Element} b The target element
 * @return {boolean}
 */
function compareNodeNames(fromEl, toEl) {
    var fromNodeName = fromEl.nodeName;
    var toNodeName = toEl.nodeName;
    var fromCodeStart, toCodeStart;

    if (fromNodeName === toNodeName) {
        return true;
    }

    fromCodeStart = fromNodeName.charCodeAt(0);
    toCodeStart = toNodeName.charCodeAt(0);

    // If the target element is a virtual DOM node or SVG node then we may
    // need to normalize the tag name before comparing. Normal HTML elements that are
    // in the "http://www.w3.org/1999/xhtml"
    // are converted to upper case
    if (fromCodeStart <= 90 && toCodeStart >= 97) { // from is upper and to is lower
        return fromNodeName === toNodeName.toUpperCase();
    } else if (toCodeStart <= 90 && fromCodeStart >= 97) { // to is upper and from is lower
        return toNodeName === fromNodeName.toUpperCase();
    } else {
        return false;
    }
}

/**
 * Create an element, optionally with a known namespace URI.
 *
 * @param {string} name the element name, e.g. 'div' or 'svg'
 * @param {string} [namespaceURI] the element's namespace URI, i.e. the value of
 * its `xmlns` attribute or its inferred namespace.
 *
 * @return {Element}
 */
function createElementNS(name, namespaceURI) {
    return !namespaceURI || namespaceURI === NS_XHTML ?
        doc.createElement(name) :
        doc.createElementNS(namespaceURI, name);
}

/**
 * Copies the children of one DOM element to another DOM element
 */
function moveChildren(fromEl, toEl) {
    var curChild = fromEl.firstChild;
    while (curChild) {
        var nextChild = curChild.nextSibling;
        toEl.appendChild(curChild);
        curChild = nextChild;
    }
    return toEl;
}

function syncBooleanAttrProp(fromEl, toEl, name) {
    if (fromEl[name] !== toEl[name]) {
        fromEl[name] = toEl[name];
        if (fromEl[name]) {
            fromEl.setAttribute(name, '');
        } else {
            fromEl.removeAttribute(name);
        }
    }
}

var specialElHandlers = {
    OPTION: function(fromEl, toEl) {
        var parentNode = fromEl.parentNode;
        if (parentNode) {
            var parentName = parentNode.nodeName.toUpperCase();
            if (parentName === 'OPTGROUP') {
                parentNode = parentNode.parentNode;
                parentName = parentNode && parentNode.nodeName.toUpperCase();
            }
            if (parentName === 'SELECT' && !parentNode.hasAttribute('multiple')) {
                if (fromEl.hasAttribute('selected') && !toEl.selected) {
                    // Workaround for MS Edge bug where the 'selected' attribute can only be
                    // removed if set to a non-empty value:
                    // https://developer.microsoft.com/en-us/microsoft-edge/platform/issues/12087679/
                    fromEl.setAttribute('selected', 'selected');
                    fromEl.removeAttribute('selected');
                }
                // We have to reset select element's selectedIndex to -1, otherwise setting
                // fromEl.selected using the syncBooleanAttrProp below has no effect.
                // The correct selectedIndex will be set in the SELECT special handler below.
                parentNode.selectedIndex = -1;
            }
        }
        syncBooleanAttrProp(fromEl, toEl, 'selected');
    },
    /**
     * The "value" attribute is special for the <input> element since it sets
     * the initial value. Changing the "value" attribute without changing the
     * "value" property will have no effect since it is only used to the set the
     * initial value.  Similar for the "checked" attribute, and "disabled".
     */
    INPUT: function(fromEl, toEl) {
        syncBooleanAttrProp(fromEl, toEl, 'checked');
        syncBooleanAttrProp(fromEl, toEl, 'disabled');

        if (fromEl.value !== toEl.value) {
            fromEl.value = toEl.value;
        }

        if (!toEl.hasAttribute('value')) {
            fromEl.removeAttribute('value');
        }
    },

    TEXTAREA: function(fromEl, toEl) {
        var newValue = toEl.value;
        if (fromEl.value !== newValue) {
            fromEl.value = newValue;
        }

        var firstChild = fromEl.firstChild;
        if (firstChild) {
            // Needed for IE. Apparently IE sets the placeholder as the
            // node value and vise versa. This ignores an empty update.
            var oldValue = firstChild.nodeValue;

            if (oldValue == newValue || (!newValue && oldValue == fromEl.placeholder)) {
                return;
            }

            firstChild.nodeValue = newValue;
        }
    },
    SELECT: function(fromEl, toEl) {
        if (!toEl.hasAttribute('multiple')) {
            var selectedIndex = -1;
            var i = 0;
            // We have to loop through children of fromEl, not toEl since nodes can be moved
            // from toEl to fromEl directly when morphing.
            // At the time this special handler is invoked, all children have already been morphed
            // and appended to / removed from fromEl, so using fromEl here is safe and correct.
            var curChild = fromEl.firstChild;
            var optgroup;
            var nodeName;
            while(curChild) {
                nodeName = curChild.nodeName && curChild.nodeName.toUpperCase();
                if (nodeName === 'OPTGROUP') {
                    optgroup = curChild;
                    curChild = optgroup.firstChild;
                    // handle empty optgroups
                    if (!curChild) {
                        curChild = optgroup.nextSibling;
                        optgroup = null;
                    }
                } else {
                    if (nodeName === 'OPTION') {
                        if (curChild.hasAttribute('selected')) {
                            selectedIndex = i;
                            break;
                        }
                        i++;
                    }
                    curChild = curChild.nextSibling;
                    if (!curChild && optgroup) {
                        curChild = optgroup.nextSibling;
                        optgroup = null;
                    }
                }
            }

            fromEl.selectedIndex = selectedIndex;
        }
    }
};

var ELEMENT_NODE = 1;
var DOCUMENT_FRAGMENT_NODE$1 = 11;
var TEXT_NODE = 3;
var COMMENT_NODE = 8;

function noop() {}

function defaultGetNodeKey(node) {
  if (node) {
    return (node.getAttribute && node.getAttribute('id')) || node.id;
  }
}

function morphdomFactory(morphAttrs) {

  return function morphdom(fromNode, toNode, options) {
    if (!options) {
      options = {};
    }

    if (typeof toNode === 'string') {
      if (fromNode.nodeName === '#document' || fromNode.nodeName === 'HTML' || fromNode.nodeName === 'BODY') {
        var toNodeHtml = toNode;
        toNode = doc.createElement('html');
        toNode.innerHTML = toNodeHtml;
      } else {
        toNode = toElement(toNode);
      }
    } else if (toNode.nodeType === DOCUMENT_FRAGMENT_NODE$1) {
      toNode = toNode.firstElementChild;
    }

    var getNodeKey = options.getNodeKey || defaultGetNodeKey;
    var onBeforeNodeAdded = options.onBeforeNodeAdded || noop;
    var onNodeAdded = options.onNodeAdded || noop;
    var onBeforeElUpdated = options.onBeforeElUpdated || noop;
    var onElUpdated = options.onElUpdated || noop;
    var onBeforeNodeDiscarded = options.onBeforeNodeDiscarded || noop;
    var onNodeDiscarded = options.onNodeDiscarded || noop;
    var onBeforeElChildrenUpdated = options.onBeforeElChildrenUpdated || noop;
    var skipFromChildren = options.skipFromChildren || noop;
    var addChild = options.addChild || function(parent, child){ return parent.appendChild(child); };
    var childrenOnly = options.childrenOnly === true;

    // This object is used as a lookup to quickly find all keyed elements in the original DOM tree.
    var fromNodesLookup = Object.create(null);
    var keyedRemovalList = [];

    function addKeyedRemoval(key) {
      keyedRemovalList.push(key);
    }

    function walkDiscardedChildNodes(node, skipKeyedNodes) {
      if (node.nodeType === ELEMENT_NODE) {
        var curChild = node.firstChild;
        while (curChild) {

          var key = undefined;

          if (skipKeyedNodes && (key = getNodeKey(curChild))) {
            // If we are skipping keyed nodes then we add the key
            // to a list so that it can be handled at the very end.
            addKeyedRemoval(key);
          } else {
            // Only report the node as discarded if it is not keyed. We do this because
            // at the end we loop through all keyed elements that were unmatched
            // and then discard them in one final pass.
            onNodeDiscarded(curChild);
            if (curChild.firstChild) {
              walkDiscardedChildNodes(curChild, skipKeyedNodes);
            }
          }

          curChild = curChild.nextSibling;
        }
      }
    }

    /**
    * Removes a DOM node out of the original DOM
    *
    * @param  {Node} node The node to remove
    * @param  {Node} parentNode The nodes parent
    * @param  {Boolean} skipKeyedNodes If true then elements with keys will be skipped and not discarded.
    * @return {undefined}
    */
    function removeNode(node, parentNode, skipKeyedNodes) {
      if (onBeforeNodeDiscarded(node) === false) {
        return;
      }

      if (parentNode) {
        parentNode.removeChild(node);
      }

      onNodeDiscarded(node);
      walkDiscardedChildNodes(node, skipKeyedNodes);
    }

    // // TreeWalker implementation is no faster, but keeping this around in case this changes in the future
    // function indexTree(root) {
    //     var treeWalker = document.createTreeWalker(
    //         root,
    //         NodeFilter.SHOW_ELEMENT);
    //
    //     var el;
    //     while((el = treeWalker.nextNode())) {
    //         var key = getNodeKey(el);
    //         if (key) {
    //             fromNodesLookup[key] = el;
    //         }
    //     }
    // }

    // // NodeIterator implementation is no faster, but keeping this around in case this changes in the future
    //
    // function indexTree(node) {
    //     var nodeIterator = document.createNodeIterator(node, NodeFilter.SHOW_ELEMENT);
    //     var el;
    //     while((el = nodeIterator.nextNode())) {
    //         var key = getNodeKey(el);
    //         if (key) {
    //             fromNodesLookup[key] = el;
    //         }
    //     }
    // }

    function indexTree(node) {
      if (node.nodeType === ELEMENT_NODE || node.nodeType === DOCUMENT_FRAGMENT_NODE$1) {
        var curChild = node.firstChild;
        while (curChild) {
          var key = getNodeKey(curChild);
          if (key) {
            fromNodesLookup[key] = curChild;
          }

          // Walk recursively
          indexTree(curChild);

          curChild = curChild.nextSibling;
        }
      }
    }

    indexTree(fromNode);

    function handleNodeAdded(el) {
      onNodeAdded(el);

      var curChild = el.firstChild;
      while (curChild) {
        var nextSibling = curChild.nextSibling;

        var key = getNodeKey(curChild);
        if (key) {
          var unmatchedFromEl = fromNodesLookup[key];
          // if we find a duplicate #id node in cache, replace `el` with cache value
          // and morph it to the child node.
          if (unmatchedFromEl && compareNodeNames(curChild, unmatchedFromEl)) {
            curChild.parentNode.replaceChild(unmatchedFromEl, curChild);
            morphEl(unmatchedFromEl, curChild);
          } else {
            handleNodeAdded(curChild);
          }
        } else {
          // recursively call for curChild and it's children to see if we find something in
          // fromNodesLookup
          handleNodeAdded(curChild);
        }

        curChild = nextSibling;
      }
    }

    function cleanupFromEl(fromEl, curFromNodeChild, curFromNodeKey) {
      // We have processed all of the "to nodes". If curFromNodeChild is
      // non-null then we still have some from nodes left over that need
      // to be removed
      while (curFromNodeChild) {
        var fromNextSibling = curFromNodeChild.nextSibling;
        if ((curFromNodeKey = getNodeKey(curFromNodeChild))) {
          // Since the node is keyed it might be matched up later so we defer
          // the actual removal to later
          addKeyedRemoval(curFromNodeKey);
        } else {
          // NOTE: we skip nested keyed nodes from being removed since there is
          //       still a chance they will be matched up later
          removeNode(curFromNodeChild, fromEl, true /* skip keyed nodes */);
        }
        curFromNodeChild = fromNextSibling;
      }
    }

    function morphEl(fromEl, toEl, childrenOnly) {
      var toElKey = getNodeKey(toEl);

      if (toElKey) {
        // If an element with an ID is being morphed then it will be in the final
        // DOM so clear it out of the saved elements collection
        delete fromNodesLookup[toElKey];
      }

      if (!childrenOnly) {
        // optional
        var beforeUpdateResult = onBeforeElUpdated(fromEl, toEl);
        if (beforeUpdateResult === false) {
          return;
        } else if (beforeUpdateResult instanceof HTMLElement) {
          fromEl = beforeUpdateResult;
          // reindex the new fromEl in case it's not in the same
          // tree as the original fromEl
          // (Phoenix LiveView sometimes returns a cloned tree,
          //  but keyed lookups would still point to the original tree)
          indexTree(fromEl);
        }

        // update attributes on original DOM element first
        morphAttrs(fromEl, toEl);
        // optional
        onElUpdated(fromEl);

        if (onBeforeElChildrenUpdated(fromEl, toEl) === false) {
          return;
        }
      }

      if (fromEl.nodeName !== 'TEXTAREA') {
        morphChildren(fromEl, toEl);
      } else {
        specialElHandlers.TEXTAREA(fromEl, toEl);
      }
    }

    function morphChildren(fromEl, toEl) {
      var skipFrom = skipFromChildren(fromEl, toEl);
      var curToNodeChild = toEl.firstChild;
      var curFromNodeChild = fromEl.firstChild;
      var curToNodeKey;
      var curFromNodeKey;

      var fromNextSibling;
      var toNextSibling;
      var matchingFromEl;

      // walk the children
      outer: while (curToNodeChild) {
        toNextSibling = curToNodeChild.nextSibling;
        curToNodeKey = getNodeKey(curToNodeChild);

        // walk the fromNode children all the way through
        while (!skipFrom && curFromNodeChild) {
          fromNextSibling = curFromNodeChild.nextSibling;

          if (curToNodeChild.isSameNode && curToNodeChild.isSameNode(curFromNodeChild)) {
            curToNodeChild = toNextSibling;
            curFromNodeChild = fromNextSibling;
            continue outer;
          }

          curFromNodeKey = getNodeKey(curFromNodeChild);

          var curFromNodeType = curFromNodeChild.nodeType;

          // this means if the curFromNodeChild doesnt have a match with the curToNodeChild
          var isCompatible = undefined;

          if (curFromNodeType === curToNodeChild.nodeType) {
            if (curFromNodeType === ELEMENT_NODE) {
              // Both nodes being compared are Element nodes

              if (curToNodeKey) {
                // The target node has a key so we want to match it up with the correct element
                // in the original DOM tree
                if (curToNodeKey !== curFromNodeKey) {
                  // The current element in the original DOM tree does not have a matching key so
                  // let's check our lookup to see if there is a matching element in the original
                  // DOM tree
                  if ((matchingFromEl = fromNodesLookup[curToNodeKey])) {
                    if (fromNextSibling === matchingFromEl) {
                      // Special case for single element removals. To avoid removing the original
                      // DOM node out of the tree (since that can break CSS transitions, etc.),
                      // we will instead discard the current node and wait until the next
                      // iteration to properly match up the keyed target element with its matching
                      // element in the original tree
                      isCompatible = false;
                    } else {
                      // We found a matching keyed element somewhere in the original DOM tree.
                      // Let's move the original DOM node into the current position and morph
                      // it.

                      // NOTE: We use insertBefore instead of replaceChild because we want to go through
                      // the `removeNode()` function for the node that is being discarded so that
                      // all lifecycle hooks are correctly invoked
                      fromEl.insertBefore(matchingFromEl, curFromNodeChild);

                      // fromNextSibling = curFromNodeChild.nextSibling;

                      if (curFromNodeKey) {
                        // Since the node is keyed it might be matched up later so we defer
                        // the actual removal to later
                        addKeyedRemoval(curFromNodeKey);
                      } else {
                        // NOTE: we skip nested keyed nodes from being removed since there is
                        //       still a chance they will be matched up later
                        removeNode(curFromNodeChild, fromEl, true /* skip keyed nodes */);
                      }

                      curFromNodeChild = matchingFromEl;
                      curFromNodeKey = getNodeKey(curFromNodeChild);
                    }
                  } else {
                    // The nodes are not compatible since the "to" node has a key and there
                    // is no matching keyed node in the source tree
                    isCompatible = false;
                  }
                }
              } else if (curFromNodeKey) {
                // The original has a key
                isCompatible = false;
              }

              isCompatible = isCompatible !== false && compareNodeNames(curFromNodeChild, curToNodeChild);
              if (isCompatible) {
                // We found compatible DOM elements so transform
                // the current "from" node to match the current
                // target DOM node.
                // MORPH
                morphEl(curFromNodeChild, curToNodeChild);
              }

            } else if (curFromNodeType === TEXT_NODE || curFromNodeType == COMMENT_NODE) {
              // Both nodes being compared are Text or Comment nodes
              isCompatible = true;
              // Simply update nodeValue on the original node to
              // change the text value
              if (curFromNodeChild.nodeValue !== curToNodeChild.nodeValue) {
                curFromNodeChild.nodeValue = curToNodeChild.nodeValue;
              }

            }
          }

          if (isCompatible) {
            // Advance both the "to" child and the "from" child since we found a match
            // Nothing else to do as we already recursively called morphChildren above
            curToNodeChild = toNextSibling;
            curFromNodeChild = fromNextSibling;
            continue outer;
          }

          // No compatible match so remove the old node from the DOM and continue trying to find a
          // match in the original DOM. However, we only do this if the from node is not keyed
          // since it is possible that a keyed node might match up with a node somewhere else in the
          // target tree and we don't want to discard it just yet since it still might find a
          // home in the final DOM tree. After everything is done we will remove any keyed nodes
          // that didn't find a home
          if (curFromNodeKey) {
            // Since the node is keyed it might be matched up later so we defer
            // the actual removal to later
            addKeyedRemoval(curFromNodeKey);
          } else {
            // NOTE: we skip nested keyed nodes from being removed since there is
            //       still a chance they will be matched up later
            removeNode(curFromNodeChild, fromEl, true /* skip keyed nodes */);
          }

          curFromNodeChild = fromNextSibling;
        } // END: while(curFromNodeChild) {}

        // If we got this far then we did not find a candidate match for
        // our "to node" and we exhausted all of the children "from"
        // nodes. Therefore, we will just append the current "to" node
        // to the end
        if (curToNodeKey && (matchingFromEl = fromNodesLookup[curToNodeKey]) && compareNodeNames(matchingFromEl, curToNodeChild)) {
          // MORPH
          if(!skipFrom){ addChild(fromEl, matchingFromEl); }
          morphEl(matchingFromEl, curToNodeChild);
        } else {
          var onBeforeNodeAddedResult = onBeforeNodeAdded(curToNodeChild);
          if (onBeforeNodeAddedResult !== false) {
            if (onBeforeNodeAddedResult) {
              curToNodeChild = onBeforeNodeAddedResult;
            }

            if (curToNodeChild.actualize) {
              curToNodeChild = curToNodeChild.actualize(fromEl.ownerDocument || doc);
            }
            addChild(fromEl, curToNodeChild);
            handleNodeAdded(curToNodeChild);
          }
        }

        curToNodeChild = toNextSibling;
        curFromNodeChild = fromNextSibling;
      }

      cleanupFromEl(fromEl, curFromNodeChild, curFromNodeKey);

      var specialElHandler = specialElHandlers[fromEl.nodeName];
      if (specialElHandler) {
        specialElHandler(fromEl, toEl);
      }
    } // END: morphChildren(...)

    var morphedNode = fromNode;
    var morphedNodeType = morphedNode.nodeType;
    var toNodeType = toNode.nodeType;

    if (!childrenOnly) {
      // Handle the case where we are given two DOM nodes that are not
      // compatible (e.g. <div> --> <span> or <div> --> TEXT)
      if (morphedNodeType === ELEMENT_NODE) {
        if (toNodeType === ELEMENT_NODE) {
          if (!compareNodeNames(fromNode, toNode)) {
            onNodeDiscarded(fromNode);
            morphedNode = moveChildren(fromNode, createElementNS(toNode.nodeName, toNode.namespaceURI));
          }
        } else {
          // Going from an element node to a text node
          morphedNode = toNode;
        }
      } else if (morphedNodeType === TEXT_NODE || morphedNodeType === COMMENT_NODE) { // Text or comment node
        if (toNodeType === morphedNodeType) {
          if (morphedNode.nodeValue !== toNode.nodeValue) {
            morphedNode.nodeValue = toNode.nodeValue;
          }

          return morphedNode;
        } else {
          // Text node to something else
          morphedNode = toNode;
        }
      }
    }

    if (morphedNode === toNode) {
      // The "to node" was not compatible with the "from node" so we had to
      // toss out the "from node" and use the "to node"
      onNodeDiscarded(fromNode);
    } else {
      if (toNode.isSameNode && toNode.isSameNode(morphedNode)) {
        return;
      }

      morphEl(morphedNode, toNode, childrenOnly);

      // We now need to loop over any keyed nodes that might need to be
      // removed. We only do the removal if we know that the keyed node
      // never found a match. When a keyed node is matched up we remove
      // it out of fromNodesLookup and we use fromNodesLookup to determine
      // if a keyed node has been matched up or not
      if (keyedRemovalList) {
        for (var i=0, len=keyedRemovalList.length; i<len; i++) {
          var elToRemove = fromNodesLookup[keyedRemovalList[i]];
          if (elToRemove) {
            removeNode(elToRemove, elToRemove.parentNode, false);
          }
        }
      }
    }

    if (!childrenOnly && morphedNode !== fromNode && fromNode.parentNode) {
      if (morphedNode.actualize) {
        morphedNode = morphedNode.actualize(fromNode.ownerDocument || doc);
      }
      // If we had to swap out the from node with a new node because the old
      // node was not compatible with the target node then we need to
      // replace the old DOM node in the original DOM tree. This is only
      // possible if the original DOM node was part of a DOM tree which
      // we know is the case if it has a parent node.
      fromNode.parentNode.replaceChild(morphedNode, fromNode);
    }

    return morphedNode;
  };
}

var morphdom = morphdomFactory(morphAttrs);

/**
 * Silver Bullet Core - Lifecycle Hooks
 */
let effects = [];
let onceEffects = [];
/**
 * Internal: Flush all pending effects
 */
const flushEffects = () => {
    const allEffects = [...effects, ...onceEffects];
    // Clear once effects immediately to prevent double-execution if an effect triggers another render
    onceEffects = [];
    allEffects.forEach(fn => {
        try {
            fn();
        }
        catch (e) {
            console.error('[Silver Bullet] Error in lifecycle hook:', e);
        }
    });
    // Clear recurring effects (they must be re-registered if needed)
    effects = [];
};

const subscribers = new Set();
let batchDepth = 0;
let activeState = null;
// Strict Mode Flag
let isMutationAllowed = false;
const allowMutation = (fn) => {
    const prev = isMutationAllowed;
    isMutationAllowed = true;
    try {
        return fn();
    }
    finally {
        isMutationAllowed = prev;
    }
};
// DevTools & Singleton Reference
let devTools = null;
const isBrowser = typeof window !== 'undefined';
if (isBrowser && window.__REDUX_DEVTOOLS_EXTENSION__) {
    devTools = window.__REDUX_DEVTOOLS_EXTENSION__.connect({ name: 'Silver Bullet App' });
}
const createStore = (initialState) => {
    // Singleton Check: If a store already exists, warn or return (but for now support one root)
    if (activeState) {
        console.warn('[Silver Bullet] A store is already active. Silver Bullet favors a Single Source of Truth.');
    }
    const handler = {
        set(target, property, value) {
            if (!isMutationAllowed) {
                console.error(`[Silver Bullet] Strict Mode Error: Direct state mutation detected on property '${String(property)}'. State changes must happen inside an action.`);
                throw new Error('[Silver Bullet] State mutation allowed only inside actions.');
            }
            target[property] = value;
            notify();
            // DevTools: Send update
            // if (devTools) {
            //     devTools.send(`MUTATE ${String(property)}`, JSON.parse(JSON.stringify(activeState)));
            // }
            return true;
        },
        get(target, property) {
            return target[property];
        }
    };
    // Deep Proxy could be implemented here for nested strictness, 
    // but for now we stick to shallow strictness for performance.
    const state = new Proxy(initialState, handler);
    activeState = state;
    // DevTools: Init & Subscribe
    if (devTools) {
        devTools.init(initialState);
        devTools.subscribe((message) => {
            if (message.type === 'DISPATCH') {
                switch (message.payload.type) {
                    case 'COMMIT':
                        devTools.init(activeState);
                        break;
                    case 'RESET':
                        window.location.reload();
                        break;
                    case 'ROLLBACK':
                    case 'JUMP_TO_STATE':
                    case 'JUMP_TO_ACTION':
                        if (message.state) {
                            const newState = JSON.parse(message.state);
                            allowMutation(() => {
                                batch(() => {
                                    Object.assign(activeState, newState);
                                });
                            });
                        }
                        break;
                }
            }
        });
    }
    return state;
};
// Helper to log actions to DevTools from Dispatcher
const dispatchToDevTools = (actionName, payload = {}) => {
    if (devTools && activeState) {
        devTools.send({ type: actionName, payload }, JSON.parse(JSON.stringify(activeState)));
    }
};
const getActiveState = () => activeState;
const batch = (fn, options = {}) => {
    const { silent = false } = options;
    batchDepth++;
    try {
        return fn();
    }
    finally {
        batchDepth--;
        if (batchDepth === 0 && !silent) {
            notify();
        }
    }
};
// Internal subscription mechanism for the rendering engine
const subscribe = (callback) => {
    subscribers.add(callback);
    return () => subscribers.delete(callback);
};
const notify = () => {
    if (batchDepth > 0)
        return;
    subscribers.forEach(callback => callback());
};
const forceNotify = () => {
    subscribers.forEach(callback => callback());
};
// Helper for 'mount' to connect store updates to UI re-render
const mount = (componentFn, rootElement) => {
    const render = () => {
        // 1. Capture Focus State
        const activeEl = document.activeElement;
        const activeId = activeEl && activeEl.id;
        const selectionStart = activeEl && activeEl.selectionStart;
        const selectionEnd = activeEl && activeEl.selectionEnd;
        // 2. Render HTML
        console.time('[Silver Bullet] StringGen');
        const html = componentFn();
        console.timeEnd('[Silver Bullet] StringGen');
        // Heuristic: For massive DOM updates, MorphDOM overhead (parsing + diffing) exceeds the benefit.
        // Fallback to innerHTML for raw speed when content is very large (> 50k chars).
        // 10k items * ~100 chars = 1,000,000 chars.
        const LARGE_DOM_THRESHOLD = 50000;
        if (rootElement.childElementCount === 0 || html.length > LARGE_DOM_THRESHOLD) {
            // Initial Render or Massive Update (Fastest)
            // Note: This destroys DOM state (scroll, input values) in changed regions, 
            // but restoreFocus handles the basics.
            rootElement.innerHTML = html;
        }
        else {
            // Update (Diffing)
            // Use <template> for significantly faster HTML-to-DOM parsing
            console.time('[Silver Bullet] ParseHTML');
            const template = document.createElement('template');
            template.innerHTML = html;
            const content = template.content;
            console.timeEnd('[Silver Bullet] ParseHTML');
            console.time('[Silver Bullet] MorphDOM');
            morphdom(rootElement, content, {
                childrenOnly: true,
                // OPTIMIZATION: Skip branch if node hasn't changed (requires 'data-checksum' or similar heuristic provided by template)
                // OR skip if the element has an ID and it's already in the same state (fallback to identity check)
                onBeforeElUpdated: function (fromEl, toEl) {
                    // If the content is identical, skip this sub-tree
                    if (fromEl.isEqualNode(toEl)) {
                        return false;
                    }
                    return true;
                },
                // OPTIMIZATION: Use 'id' or 'key' attribute for element reordering
                getNodeKey: function (node) {
                    if (node instanceof HTMLElement) {
                        return node.id || node.getAttribute('key') || null;
                    }
                    return null;
                }
            });
            console.timeEnd('[Silver Bullet] MorphDOM');
        }
        // 3. Restore Focus (Morphdom usually preserves it, but we keep as backup/poly-fill logic)
        if (activeId) {
            const el = document.getElementById(activeId);
            if (el) {
                el.focus();
                // Restore cursor position for inputs/textareas
                if (typeof selectionStart === 'number' && typeof selectionEnd === 'number' && el.setSelectionRange) {
                    try {
                        el.setSelectionRange(selectionStart, selectionEnd);
                    }
                    catch (e) {
                        // Ignore errors for non-text inputs
                    }
                }
            }
        }
        // 4. Lifecycle Hooks
        flushEffects();
    };
    // Initial render
    render();
    // Reveal the app (hidden by default to prevent FOUC)
    revealApp();
    // Subscribe to store updates
    subscribe(render);
};

/**
 * Silver Bullet Core - Frequency-Aware Dispatcher
 */
class Dispatcher {
    timers;
    lastExecutions;
    constructor() {
        this.timers = new Map();
        this.lastExecutions = new Map();
    }
    dispatch(actionFn, config, args) {
        const { mode = 'immediate', frequencyLimit = '0ms' } = config;
        const actionId = actionFn.name || 'anonymous_action';
        const limitMs = this.parseDuration(frequencyLimit);
        if (mode === 'immediate') {
            return this.execute(actionFn, args);
        }
        if (mode === 'stabilized') {
            // Debounce behavior: Wait for silence
            return this.stabilize(actionId, actionFn, args, limitMs);
        }
        if (mode === 'paced') {
            // Throttle behavior: Enforce max frequency
            return this.pace(actionId, actionFn, args, limitMs);
        }
    }
    execute(actionFn, args, silent = false) {
        // Inject state as the first argument
        const state = getActiveState();
        if (!state) {
            console.warn('[Silver Bullet] No active store found. Action executed without state.');
            return;
        }
        // Batch updates: Notify only after action completes (unless silent)
        return batch(() => {
            const result = allowMutation(() => actionFn(state, ...args));
            // Log to Redux DevTools
            if (!silent) {
                const actionName = actionFn.name || 'anonymous_action';
                dispatchToDevTools(actionName, args);
            }
            return result;
        }, { silent });
    }
    stabilize(id, fn, args, delay) {
        if (this.timers.has(id)) {
            clearTimeout(this.timers.get(id));
        }
        return new Promise((resolve) => {
            const timer = setTimeout(() => {
                this.timers.delete(id);
                resolve(this.execute(fn, args));
            }, delay);
            this.timers.set(id, timer);
        });
    }
    pace(id, fn, args, limit) {
        const now = Date.now();
        const last = this.lastExecutions.get(id) || 0;
        const remaining = limit - (now - last);
        // Core Requirement: State must ALWAYS be updated to prevent data loss (e.g. LLM tokens).
        // Strategy: Execute silently during lockout, and schedule a trailing re-render.
        if (remaining <= 0) {
            // Leading Edge: Execute and Render immediately
            this.lastExecutions.set(id, now);
            if (this.timers.has(id)) {
                clearTimeout(this.timers.get(id));
                this.timers.delete(id);
            }
            return Promise.resolve(this.execute(fn, args, false));
        }
        else {
            // Lockout period: Execute silently (update state only)
            const result = this.execute(fn, args, true);
            // Schedule Trailing Edge: One final render after the frequency window closes
            if (!this.timers.has(id)) {
                const timer = setTimeout(() => {
                    forceNotify();
                    this.timers.delete(id);
                    // Update timestamp to the end of the window
                    this.lastExecutions.set(id, Date.now());
                }, remaining);
                this.timers.set(id, timer);
            }
            return Promise.resolve(result);
        }
    }
    parseDuration(str) {
        return parseInt(str.replace('ms', ''), 10) || 0;
    }
}
const dispatcher = new Dispatcher();

/**
 * Silver Bullet Core - Action Wrapper
 */
const action = (fn, config = {}) => {
    // Return a clearable wrapper that delegates to the dispatcher
    const wrappedAction = (...args) => {
        return dispatcher.dispatch(fn, config, args);
    };
    // Attach metadata for debugging
    wrappedAction._isSilverBulletAction = true;
    wrappedAction._config = config;
    return wrappedAction;
};

/**
 * Silver Bullet - Utilities
 */
/**
 * Conditional class joining
 * cx('a', 'b', false && 'c') => 'a b'
 */
const cx = (...args) => {
    return args
        .filter(Boolean)
        .map(arg => typeof arg === 'string' ? arg.trim() : arg)
        .filter(Boolean)
        .join(' ');
};

/**
 * Silver Bullet Core - Routing System (SIMD/Segment Optimized)
 */
// Optimization: Pre-split path for faster scanning
const parseSegments = (path) => {
    return path.split('/').filter(s => s.length > 0);
};
class Router {
    routes;
    store;
    currentRoute = null;
    constructor(routes, store) {
        this.store = store;
        this.routes = routes.map(route => ({
            ...route,
            segments: parseSegments(route.path),
            isWildcard: route.path.includes('*')
        }));
        // Initialize Router State within Global Store
        // Robust initialization using allowMutation
        allowMutation(() => {
            // Check if router exists, if not initialize it
            if (!this.store.router) {
                this.store.router = {
                    path: typeof window !== 'undefined' ? window.location.pathname : '/',
                    params: {}
                };
            }
        });
        if (typeof window !== 'undefined') {
            window.addEventListener('popstate', () => {
                this.handleNavigation(window.location.pathname);
            });
            // Initial match
            this.handleNavigation(window.location.pathname);
        }
    }
    matchRoute(urlSegments) {
        // Linear scan optimizing for segment mismatch (SIMD concept applied to JS arrays)
        for (const route of this.routes) {
            const routeSegments = route.segments;
            const params = {};
            let isMatch = true;
            // 1. Wildcard Optimization
            if (route.isWildcard) {
                if (route.path === '*' || route.path === '/*')
                    return { route, params };
                // Prefix match behavior for /docs/*
                if (urlSegments.length >= routeSegments.length - 1) {
                    for (let i = 0; i < routeSegments.length - 1; i++) {
                        if (routeSegments[i] !== urlSegments[i]) {
                            isMatch = false;
                            break;
                        }
                    }
                    if (isMatch)
                        return { route, params };
                }
                continue;
            }
            // 2. Length Check (Fast Fail)
            if (routeSegments.length !== urlSegments.length)
                continue;
            // 3. Segment Match
            for (let i = 0; i < routeSegments.length; i++) {
                const rS = routeSegments[i];
                const uS = urlSegments[i];
                if (rS.charCodeAt(0) === 58) { // ':' character check (Fast)
                    params[rS.slice(1)] = uS;
                }
                else if (rS !== uS) {
                    isMatch = false;
                    break;
                }
            }
            if (isMatch)
                return { route, params };
        }
        return null;
    }
    handleNavigation(path) {
        // Normalize path
        const urlSegments = parseSegments(path);
        console.log(`[Router] Navigating to: ${path}`);
        const match = this.matchRoute(urlSegments);
        if (match) {
            console.log(`[Router] Match: ${match.route.path}`);
            batch(() => {
                this.currentRoute = match.route;
                allowMutation(() => {
                    // Ensure store.router exists before assignment to avoid crash
                    if (!this.store.router)
                        this.store.router = { path: '/', params: {} };
                    this.store.router.params = match.params;
                    this.store.router.path = path;
                });
            });
            this.updateSEO(match.route);
        }
        else {
            console.warn('[Router] No match');
            // Fallback to 404
            batch(() => {
                this.currentRoute = this.routes.find(r => r.path === '*') || { path: '*', component: () => '<h1>404 Not Found</h1>' };
                allowMutation(() => {
                    if (!this.store.router)
                        this.store.router = { path: '/', params: {} };
                    this.store.router.params = {};
                    this.store.router.path = path;
                });
            });
        }
    }
    updateSEO(route) {
        if (typeof document === 'undefined')
            return;
        if (route.title)
            document.title = route.title;
        if (route.meta) {
            Object.entries(route.meta).forEach(([name, content]) => {
                let metaEl = document.querySelector(`meta[name="${name}"]`) || document.querySelector(`meta[property="${name}"]`);
                if (!metaEl) {
                    metaEl = document.createElement('meta');
                    if (name.startsWith('og:'))
                        metaEl.setAttribute('property', name);
                    else
                        metaEl.setAttribute('name', name);
                    document.head.appendChild(metaEl);
                }
                metaEl.setAttribute('content', content);
            });
        }
    }
    navigate(path) {
        if (typeof window === 'undefined')
            return;
        if (window.location.pathname === path)
            return;
        window.history.pushState({}, '', path);
        this.handleNavigation(window.location.pathname);
    }
    initAnchors() {
        if (typeof window === 'undefined')
            return;
        window.addEventListener('click', (e) => {
            const link = e.target.closest('a');
            if (link) {
                const href = link.getAttribute('href');
                // CRITICAL: Only hijack links explicitly marked with data-sb-link
                // This allows cross-app navigation (/docs, /examples) to trigger full page reloads
                // while keeping intra-app navigation (within docs or examples) as SPA
                if (href && link.hasAttribute('data-sb-link')) {
                    // Internal SPA navigation
                    if (href.startsWith('/') || href.startsWith(window.location.origin)) {
                        e.preventDefault();
                        const url = new URL(href, window.location.origin);
                        this.navigate(url.pathname);
                    }
                }
                // If no data-sb-link, let browser handle it normally (full page reload)
            }
        });
    }
    view() {
        if (!this.currentRoute)
            return '';
        return this.currentRoute.component(this.store.router.params);
    }
    /**
     * Helper for active link detection
     */
    is(path) {
        if (!this.store.router)
            return false;
        return this.store.router.path === path;
    }
}
const createRouter = (routes, options) => new Router(routes, options.store); // options.store is strictly required now
const Link = ({ to, text, className = '' }) => {
    // Add data-sb-link to opt-in to SPA routing
    return `<a href="${to}" data-sb-link class="${className}">${text}</a>`;
};

/**
 * Silver Bullet Core - Main Entry Point
 */
// Initialize Defaults
initHotReload();
initStyles();

// Forced Update
// Item provider function (stored outside proxy to avoid function access issues)
const itemProvider = (i) => ({ id: i, text: `Item ${i}` });
const store = createStore({
    isMenuOpen: false,
    benchmark: {
        testName: "Idle",
        totalItems: 0,
        stabilizedCount: 0,
        renderTime: "0",
        isRunning: false,
        scrollTop: 0,
        viewportHeight: 400,
        itemHeight: 28
    },
    router: { path: '/', params: {} } // Initial Router State
});
const toggleMenu = action((state) => {
    state.isMenuOpen = !state.isMenuOpen;
});
window.toggleMenu = () => toggleMenu();
// Helper actions for async updates (Strict Mode Compliance)
const startThroughputTest = action((state) => {
    state.benchmark.totalItems = 1000000;
});
const finishThroughputTest = action((state, time) => {
    state.benchmark.renderTime = time;
    state.benchmark.isRunning = false;
});
const runRenderTest = action((state) => {
    state.benchmark.testName = "Render Throughput (1M items)";
    state.benchmark.isRunning = true;
    state.benchmark.totalItems = 0;
    setTimeout(() => {
        const start = performance.now();
        startThroughputTest(); // Action 1: Mutate totalItems
        setTimeout(() => {
            const end = performance.now();
            finishThroughputTest((end - start).toFixed(2)); // Action 2: Mutate renderTime & isRunning
        }, 0);
    }, 100);
});
const incrementStabilized = action((state) => {
    state.benchmark.stabilizedCount++;
}, {
    mode: 'stabilized',
    frequencyLimit: '100ms'
});
const finishStabilityTest = action((state) => {
    state.benchmark.isRunning = false;
});
const runStabilityTest = action((state) => {
    state.benchmark.testName = "Dispatcher Stability (100 rapidly fired events)";
    state.benchmark.isRunning = true;
    state.benchmark.stabilizedCount = 0;
    let fired = 0;
    const interval = setInterval(() => {
        fired++;
        incrementStabilized();
        if (fired >= 100) {
            clearInterval(interval);
            setTimeout(() => {
                finishStabilityTest();
            }, 1000);
        }
    }, 2);
});
window.runRenderTest = () => runRenderTest();
window.runStabilityTest = () => runStabilityTest();
const handleScrollAction = action((state, scrollTop, clientHeight) => {
    state.benchmark.scrollTop = scrollTop;
    state.benchmark.viewportHeight = clientHeight;
}, { mode: 'paced' });
window.handleScroll = (el) => {
    handleScrollAction(el.scrollTop, el.clientHeight);
};
const BenchmarkContent = () => `
    <div class="prose prose-slate max-w-none">
        <h1 class="text-3xl font-bold text-slate-900 mb-6">Performance Benchmarks</h1>
        <p class="text-slate-600 mb-8">
            Silver Bullet is designed for massive scale. The demo below renders <strong class="text-blue-600">1,000,000 virtual DOM nodes</strong> using our 
            selective hydration and Data Supplier pattern.
        </p>
        
        <div class="not-prose bg-white p-6 rounded-xl shadow-lg border border-slate-200 mb-12">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div class="space-y-4">
                    <button onclick="runRenderTest()" class="${cx("w-full px-4 py-3 rounded-lg font-bold transition-all", store.benchmark.isRunning ? "bg-gray-200 text-gray-400 cursor-not-allowed" : "bg-blue-600 text-white hover:bg-blue-700")}" ${store.benchmark.isRunning ? 'disabled' : ''}>Run Render Test (1M Items)</button>
                    <button onclick="runStabilityTest()" class="${cx("w-full px-4 py-3 rounded-lg font-bold transition-all", store.benchmark.isRunning ? "bg-gray-200 text-gray-400 cursor-not-allowed" : "bg-emerald-500 text-white hover:bg-emerald-600")}" ${store.benchmark.isRunning ? 'disabled' : ''}>Run Dispatcher Stability Test</button>
                </div>
                <div class="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <h2 class="text-lg font-semibold text-gray-600 mb-2">Metrics</h2>
                    <div class="space-y-2 text-sm">
                        <div class="flex justify-between"><span>Current Test:</span><span class="font-bold text-gray-800">${store.benchmark.testName}</span></div>
                        <div class="flex justify-between"><span>Render Time:</span><span class="font-bold text-silver-bullet-primary">${store.benchmark.renderTime} ms</span></div>
                        <div class="flex justify-between"><span>Stabilized Commits:</span><span class="font-bold text-emerald-600">${store.benchmark.stabilizedCount}</span></div>
                        <div class="flex justify-between"><span>List Items Rendered:</span><span class="font-bold text-gray-800">${store.benchmark.totalItems.toLocaleString()}</span></div>
                    </div>
                </div>
            </div>
            
            <div class="border-t pt-4">
                <h3 class="text-sm font-semibold text-gray-500 mb-2">Render Output (Virtual Scroll)</h3>
                <div id="list-container" class="relative h-64 overflow-y-auto border rounded p-2 bg-white" style="contain: strict;" onscroll="handleScroll(this)">
                    <div style="height: ${store.benchmark.totalItems * store.benchmark.itemHeight}px; position: relative;">
                        ${(() => {
    const startIndex = Math.floor(store.benchmark.scrollTop / store.benchmark.itemHeight);
    const endIndex = Math.min(store.benchmark.totalItems - 1, Math.floor((store.benchmark.scrollTop + store.benchmark.viewportHeight) / store.benchmark.itemHeight));
    let itemsHtml = '';
    for (let i = startIndex; i <= endIndex; i++) {
        const item = itemProvider(i);
        itemsHtml += `<div id="item-${item.id}" key="${item.id}" class="absolute left-0 right-0 text-xs text-gray-600 bg-gray-50 p-1 rounded border-b border-white" style="height: ${store.benchmark.itemHeight}px; transform: translateY(${i * store.benchmark.itemHeight}px);">${item.text}</div>`;
    }
    return itemsHtml;
})()}
                    </div>
                </div>
            </div>
        </div>
    </div>
`;
const CoreContent = () => `
    <div class="prose prose-slate max-w-none">
        <h1 class="text-3xl font-bold text-slate-900 mb-6">Core Concepts</h1>
        
        <h2 id="philosophy" class="text-2xl font-bold text-slate-800 mt-8 mb-4">The Philosophy: Reactive Action</h2>
        <p class="text-slate-600 mb-4 leading-relaxed">
            Traditional frameworks often rely on complex "Ref" or "Signal" graphs that trigger updates on every micro-change. 
            <strong>Silver Bullet</strong> flips this: <strong class="text-silver-bullet-primary">State should only change when an Action successfully completes.</strong>
        </p>
        <p class="text-slate-600 mb-4 leading-relaxed">
            By controlling the <em>flow</em> of actions, Silver Bullet provides built-in stability and predictability for your application, 
            making it impossible to trigger accidental re-render loops or stale-state bugs.
        </p>

        <h2 id="dispatcher" class="text-2xl font-bold text-slate-800 mt-8 mb-4">Frequency-Aware Dispatcher</h2>
        <p class="text-slate-600 mb-4 leading-relaxed">
            The heart of Silver Bullet is the Dispatcher. It doesn't just execute code; it analyzes <em>how often</em> you are asking it to execute and applies performance policies accordingly.
        </p>

        <h3 class="text-xl font-bold text-slate-700 mt-6 mb-3">Execution Modes</h3>
        <p class="text-slate-600 mb-4">When defining an <code>action</code>, you can specify a <code>mode</code> to handle high-frequency events:</p>
        <div class="grid md:grid-cols-3 gap-6 mb-8">
            <div class="bg-white p-4 rounded-xl border border-slate-200">
                <strong class="block text-slate-900 mb-1 font-mono text-sm uppercase tracking-wider">immediate</strong>
                <p class="text-xs text-slate-500">Executes instantly. Ideal for button clicks, toggles, and direct user intents.</p>
            </div>
            <div class="bg-white p-4 rounded-xl border border-slate-200">
                <strong class="block text-slate-900 mb-1 font-mono text-sm uppercase tracking-wider">stabilized</strong>
                <p class="text-xs text-slate-500">The "Debounce" mode. Waits for a silence period before running. Perfect for search bars.</p>
            </div>
            <div class="bg-white p-4 rounded-xl border border-slate-200">
                <strong class="block text-slate-900 mb-1 font-mono text-sm uppercase tracking-wider">paced</strong>
                <p class="text-xs text-slate-500">The "Throttle" mode. Executes immediately then waits. Essential for smooth scrolling and AI streaming.</p>
            </div>
        </div>

        <h2 id="store" class="text-2xl font-bold text-slate-800 mt-12 mb-4">Unified Store</h2>
        <p class="text-slate-600 mb-4 leading-relaxed">
            Silver Bullet uses a single source of truth powered by ES6 Proxies. Just update the state, and the UI follows.
        </p>
    </div>
`;
const ApiContent = () => `
    <div class="prose prose-slate max-w-none">
        <h1 class="text-3xl font-bold text-slate-900 mb-6">API Reference</h1>
        
        <h2 id="createStore" class="text-2xl font-bold text-slate-800 mt-8 mb-4"><code>createStore(initialState)</code></h2>
        <p class="text-slate-600 mb-4">Creates a reactive store proxy.</p>
        <ul class="list-disc pl-5 text-slate-600 mb-6">
            <li><strong>Arguments</strong>: <code>initialState</code> (Object)</li>
            <li><strong>Returns</strong>: <code>Proxy</code> of the state.</li>
        </ul>

        <h2 id="action" class="text-2xl font-bold text-slate-800 mt-8 mb-4"><code>action(handler, config)</code></h2>
        <p class="text-slate-600 mb-4">Wraps a function with the Dispatcher logic.</p>

        <h2 id="mount" class="text-2xl font-bold text-slate-800 mt-8 mb-4"><code>mount(componentFn, rootElement)</code></h2>
        <p class="text-slate-600 mb-4">Mounts a functional component to the DOM and subscribes to store updates.</p>

        <h2 id="createRouter" class="text-2xl font-bold text-slate-800 mt-8 mb-4"><code>createRouter(routes, options)</code></h2>
        <p class="text-slate-600 mb-4 text-emerald-600 font-semibold bg-emerald-50 p-2 rounded">New in v0.1.0: Built-in SPA routing.</p>
        <p class="text-slate-600 mb-4">Initialize the application router with a list of route definitions.</p>

        <h2 id="configure" class="text-2xl font-bold text-slate-800 mt-8 mb-4"><code>configure(config)</code></h2>
        <p class="text-slate-600 mb-4 text-emerald-600 font-semibold bg-emerald-50 p-2 rounded">New in v0.1.0: Global framework configuration.</p>
        <p class="text-slate-600 mb-4">Set global settings for the framework. Currently supports:</p>
        <pre class="bg-slate-50 p-4 rounded-lg font-mono text-sm mb-4"><code>{
  hotReload: <span class="text-purple-600">true</span>,      <span class="text-slate-400">// Enable/disable hot reload (default: true)</span>
  hotReloadPort: <span class="text-blue-600">35729</span>, <span class="text-slate-400">// Change WebSocket port</span>
  hotReloadPath: <span class="text-green-600">'/livereload'</span>,
  useTailwind: <span class="text-purple-600">true</span>,      <span class="text-slate-400">// Auto-inject Tailwind (default: true)</span>
  theme: {
    colors: {
       primary: <span class="text-green-600">'#3B82F6'</span>
    }
  }
}</code></pre>

        <h2 id="styling" class="text-2xl font-bold text-slate-800 mt-12 mb-4">Styling & Tailwind</h2>
        <p class="text-slate-600 mb-4 leading-relaxed">
            Silver Bullet is a Tailwind-first framework. By default, it automatically injects the Tailwind CSS CDN and applies a optimized configuration based on the framework's design tokens.
        </p>
        <div class="bg-emerald-50 border-l-4 border-emerald-400 p-4 mb-8">
            <div class="flex">
                <div class="flex-shrink-0">
                    <svg class="h-5 w-5 text-emerald-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>
                </div>
                <div class="ml-3">
                    <p class="text-sm text-emerald-700 font-medium">
                        You no longer need to include <code>&lt;script src="tailwindcss.com"&gt;</code> in your HTML files.
                    </p>
                </div>
            </div>
        </div>

        <h2 id="hot-reload" class="text-2xl font-bold text-slate-800 mt-12 mb-4">Hot Reloading</h2>
        <p class="text-slate-600 mb-4 leading-relaxed">
            Silver Bullet includes built-in support for browser hot reloading. When running on <code>localhost</code>, the framework automatically attempts to connect to a LiveReload-compatible WebSocket server.
        </p>
        <div class="bg-blue-50 border-l-4 border-blue-400 p-4 mb-8">
            <div class="flex">
                <div class="flex-shrink-0">
                    <svg class="h-5 w-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/></svg>
                </div>
                <div class="ml-3">
                    <p class="text-sm text-blue-700 font-medium">
                        Hot reload is enabled by default in development but can be disabled via <code>configure({ hotReload: false })</code>.
                    </p>
                </div>
            </div>
        </div>
    </div>
`;
const ArchContent = () => `
    <div class="prose prose-slate max-w-none">
        <h1 class="text-3xl font-bold text-slate-900 mb-6">Architecture</h1>
        
        <h2 class="text-2xl font-bold text-slate-800 mt-8 mb-4">Reactive Action Lifecycle</h2>
        <p class="text-slate-600 mb-6">
            Silver Bullet interposes a <strong>Frequency-Aware Dispatcher</strong> between the user event and the state mutation.
        </p>

        <div class="bg-white border border-slate-200 rounded-2xl p-8 mb-12 shadow-sm">
            <div class="flex flex-col md:flex-row items-center justify-between gap-4 text-center">
                <div class="bg-slate-100 px-4 py-2 rounded-lg font-bold text-slate-600">Event Trigger</div>
                <svg class="w-6 h-6 text-slate-300 hidden md:block" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                <div class="bg-blue-600 px-4 py-2 rounded-lg font-bold text-white shadow-lg">Dispatcher (FAD)</div>
                <svg class="w-6 h-6 text-slate-300 hidden md:block" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                <div class="bg-emerald-500 px-4 py-2 rounded-lg font-bold text-white shadow-lg">Unified Store</div>
                <svg class="w-6 h-6 text-slate-300 hidden md:block" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                <div class="bg-slate-800 px-4 py-2 rounded-lg font-bold text-white shadow-lg">DOM Patch</div>
            </div>
        </div>

        <h2 class="text-2xl font-bold text-slate-800 mt-12 mb-4">Performance Strategy</h2>
        <p class="text-slate-600 mb-4 leading-relaxed">
            By combining <strong>Selective Hydration</strong> with the <strong>Data Supplier</strong> pattern, Silver Bullet ensures that memory usage remains flat even as your dataset grows exponentially.
        </p>
    </div>
`;
// --- Router Setup ---
const routes = [
    {
        path: '/docs/',
        component: CoreContent,
        title: 'Silver Bullet - Core Concepts',
        meta: { description: 'Learn the fundamental philosophy of Silver Bullet rendering.' }
    },
    {
        path: '/docs/api',
        component: ApiContent,
        title: 'Silver Bullet - API Reference',
        meta: { description: 'Full API documentation for Silver Bullet components and hooks.' }
    },
    {
        path: '/docs/architecture',
        component: ArchContent,
        title: 'Silver Bullet - Architecture',
        meta: { description: 'Deep dive into the Frequency-Aware Dispatcher and DOM patching.' }
    },
    {
        path: '/docs/benchmarks',
        component: BenchmarkContent,
        title: 'Silver Bullet - Benchmarks',
        meta: { description: 'Live performance demonstration of 1M row rendering.' }
    },
    { path: '*', component: CoreContent }
];
const router = createRouter(routes, { store });
if (!router) {
    throw new Error('Failed to initialize router');
}
const SidebarContents = (itemClass) => {
    // Determine active route for highlighting
    const currentPath = router.store.router.path;
    return `
        ${Link({
        to: '/docs/',
        text: 'Core Concepts',
        className: cx(itemClass, (currentPath === '/docs/' || currentPath.endsWith('index.html')) ? 'bg-blue-100 text-silver-bullet-primary' : 'text-slate-600 hover:bg-white hover:text-slate-900')
    })}
        ${Link({
        to: '/docs/api',
        text: 'API Reference',
        className: cx(itemClass, currentPath === '/docs/api' ? 'bg-blue-100 text-silver-bullet-primary' : 'text-slate-600 hover:bg-white hover:text-slate-900')
    })}
    ${Link({
        to: '/docs/architecture',
        text: 'Architecture',
        className: cx(itemClass, currentPath === '/docs/architecture' ? 'bg-blue-100 text-silver-bullet-primary' : 'text-slate-600 hover:bg-white hover:text-slate-900')
    })}
    ${Link({
        to: '/docs/benchmarks',
        text: 'Benchmarks',
        className: cx(itemClass, currentPath === '/docs/benchmarks' ? 'bg-blue-100 text-silver-bullet-primary' : 'text-slate-600 hover:bg-white hover:text-slate-900')
    })}
    `;
};
const App = () => `
    <div id="sb-root">
        <!-- Header -->
        <nav class="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="flex justify-between items-center h-16">
                    <a href="../index.html" class="flex-shrink-0 flex items-center gap-2 hover:opacity-80 transition-opacity">
                         <div class="w-9 h-9 bg-silver-bullet-primary rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-sm">S</div>
                         <span class="font-bold text-xl tracking-tight text-slate-900">Silver Bullet</span>
                    </a>
                    <div class="hidden md:flex space-x-8">
                        <a href="/" class="text-slate-600 hover:text-silver-bullet-primary transition-colors font-semibold">Home</a>
                        ${Link({ to: '/docs/', text: 'Documentation', className: cx('transition-colors font-semibold', router.store.router.path.includes('docs') ? 'text-silver-bullet-primary' : 'text-slate-600 hover:text-silver-bullet-primary') })}
                        <a href="../examples/index.html" class="text-slate-600 hover:text-silver-bullet-primary transition-colors font-semibold">Examples</a>
                        <a href="https://github.com/google-deepmind/silver-bullet" class="text-slate-600 hover:text-silver-bullet-primary transition-colors font-semibold">GitHub</a>
                    </div>
                    <div class="md:hidden">
                        <button onclick="toggleMenu()" class="text-slate-600 hover:text-slate-900">
                            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
            <!-- Mobile Menu -->
            <div class="${cx('md:hidden bg-white border-b', store.isMenuOpen ? 'block' : 'hidden')}">
                <div class="px-4 pt-2 pb-6 space-y-2 border-t border-slate-100">
                    <div class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-3 pt-4">Navigation</div>
                    <a href="../index.html" class="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50">Home</a>
                    <a href="../examples/index.html" class="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50">Examples</a>
                    
                    <div class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-3 pt-4">Documentation</div>
                    ${SidebarContents('block px-3 py-2 rounded-md text-base font-medium')}
                </div>
            </div>
        </nav>

        <div class="flex flex-1 pt-16">
            <!-- Sidebar -->
            <aside class="w-64 bg-slate-50 border-r border-slate-200 hidden md:block h-[calc(100vh-4rem)] sticky top-16 overflow-y-auto">
                <nav class="p-6 space-y-1">
                    ${SidebarContents('flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-lg transition-colors')}
                </nav>
            </aside>

            <!-- Main Content -->
            <main class="flex-1 p-8 md:p-12 max-w-4xl">
                ${router.view()}
            </main>
        </div>
    </div>
`;
window.addEventListener('DOMContentLoaded', () => {
    mount(App, document.getElementById('app'));
});
//# sourceMappingURL=docs.js.map
