"use strict";
(self["webpackChunk"] = self["webpackChunk"] || []).push([["resources_js_src_components_Pallets_Pallets_js"],{

/***/ "./resources/js/src/Actions/PalletsAction.js":
/*!***************************************************!*\
  !*** ./resources/js/src/Actions/PalletsAction.js ***!
  \***************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "addPallet": () => (/* binding */ addPallet),
/* harmony export */   "deletePallet": () => (/* binding */ deletePallet),
/* harmony export */   "getPallets": () => (/* binding */ getPallets),
/* harmony export */   "savePalletSettings": () => (/* binding */ savePalletSettings),
/* harmony export */   "togglePalletAvailability": () => (/* binding */ togglePalletAvailability),
/* harmony export */   "updatePallet": () => (/* binding */ updatePallet)
/* harmony export */ });
/* harmony import */ var _index__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../index */ "./resources/js/src/index.js");
/* harmony import */ var _Locations__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _utils_appBridge__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../utils/appBridge */ "./resources/js/src/utils/appBridge.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _regeneratorRuntime() { "use strict"; /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/facebook/regenerator/blob/main/LICENSE */ _regeneratorRuntime = function _regeneratorRuntime() { return exports; }; var exports = {}, Op = Object.prototype, hasOwn = Op.hasOwnProperty, defineProperty = Object.defineProperty || function (obj, key, desc) { obj[key] = desc.value; }, $Symbol = "function" == typeof Symbol ? Symbol : {}, iteratorSymbol = $Symbol.iterator || "@@iterator", asyncIteratorSymbol = $Symbol.asyncIterator || "@@asyncIterator", toStringTagSymbol = $Symbol.toStringTag || "@@toStringTag"; function define(obj, key, value) { return Object.defineProperty(obj, key, { value: value, enumerable: !0, configurable: !0, writable: !0 }), obj[key]; } try { define({}, ""); } catch (err) { define = function define(obj, key, value) { return obj[key] = value; }; } function wrap(innerFn, outerFn, self, tryLocsList) { var protoGenerator = outerFn && outerFn.prototype instanceof Generator ? outerFn : Generator, generator = Object.create(protoGenerator.prototype), context = new Context(tryLocsList || []); return defineProperty(generator, "_invoke", { value: makeInvokeMethod(innerFn, self, context) }), generator; } function tryCatch(fn, obj, arg) { try { return { type: "normal", arg: fn.call(obj, arg) }; } catch (err) { return { type: "throw", arg: err }; } } exports.wrap = wrap; var ContinueSentinel = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} var IteratorPrototype = {}; define(IteratorPrototype, iteratorSymbol, function () { return this; }); var getProto = Object.getPrototypeOf, NativeIteratorPrototype = getProto && getProto(getProto(values([]))); NativeIteratorPrototype && NativeIteratorPrototype !== Op && hasOwn.call(NativeIteratorPrototype, iteratorSymbol) && (IteratorPrototype = NativeIteratorPrototype); var Gp = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(IteratorPrototype); function defineIteratorMethods(prototype) { ["next", "throw", "return"].forEach(function (method) { define(prototype, method, function (arg) { return this._invoke(method, arg); }); }); } function AsyncIterator(generator, PromiseImpl) { function invoke(method, arg, resolve, reject) { var record = tryCatch(generator[method], generator, arg); if ("throw" !== record.type) { var result = record.arg, value = result.value; return value && "object" == _typeof(value) && hasOwn.call(value, "__await") ? PromiseImpl.resolve(value.__await).then(function (value) { invoke("next", value, resolve, reject); }, function (err) { invoke("throw", err, resolve, reject); }) : PromiseImpl.resolve(value).then(function (unwrapped) { result.value = unwrapped, resolve(result); }, function (error) { return invoke("throw", error, resolve, reject); }); } reject(record.arg); } var previousPromise; defineProperty(this, "_invoke", { value: function value(method, arg) { function callInvokeWithMethodAndArg() { return new PromiseImpl(function (resolve, reject) { invoke(method, arg, resolve, reject); }); } return previousPromise = previousPromise ? previousPromise.then(callInvokeWithMethodAndArg, callInvokeWithMethodAndArg) : callInvokeWithMethodAndArg(); } }); } function makeInvokeMethod(innerFn, self, context) { var state = "suspendedStart"; return function (method, arg) { if ("executing" === state) throw new Error("Generator is already running"); if ("completed" === state) { if ("throw" === method) throw arg; return doneResult(); } for (context.method = method, context.arg = arg;;) { var delegate = context.delegate; if (delegate) { var delegateResult = maybeInvokeDelegate(delegate, context); if (delegateResult) { if (delegateResult === ContinueSentinel) continue; return delegateResult; } } if ("next" === context.method) context.sent = context._sent = context.arg;else if ("throw" === context.method) { if ("suspendedStart" === state) throw state = "completed", context.arg; context.dispatchException(context.arg); } else "return" === context.method && context.abrupt("return", context.arg); state = "executing"; var record = tryCatch(innerFn, self, context); if ("normal" === record.type) { if (state = context.done ? "completed" : "suspendedYield", record.arg === ContinueSentinel) continue; return { value: record.arg, done: context.done }; } "throw" === record.type && (state = "completed", context.method = "throw", context.arg = record.arg); } }; } function maybeInvokeDelegate(delegate, context) { var methodName = context.method, method = delegate.iterator[methodName]; if (undefined === method) return context.delegate = null, "throw" === methodName && delegate.iterator["return"] && (context.method = "return", context.arg = undefined, maybeInvokeDelegate(delegate, context), "throw" === context.method) || "return" !== methodName && (context.method = "throw", context.arg = new TypeError("The iterator does not provide a '" + methodName + "' method")), ContinueSentinel; var record = tryCatch(method, delegate.iterator, context.arg); if ("throw" === record.type) return context.method = "throw", context.arg = record.arg, context.delegate = null, ContinueSentinel; var info = record.arg; return info ? info.done ? (context[delegate.resultName] = info.value, context.next = delegate.nextLoc, "return" !== context.method && (context.method = "next", context.arg = undefined), context.delegate = null, ContinueSentinel) : info : (context.method = "throw", context.arg = new TypeError("iterator result is not an object"), context.delegate = null, ContinueSentinel); } function pushTryEntry(locs) { var entry = { tryLoc: locs[0] }; 1 in locs && (entry.catchLoc = locs[1]), 2 in locs && (entry.finallyLoc = locs[2], entry.afterLoc = locs[3]), this.tryEntries.push(entry); } function resetTryEntry(entry) { var record = entry.completion || {}; record.type = "normal", delete record.arg, entry.completion = record; } function Context(tryLocsList) { this.tryEntries = [{ tryLoc: "root" }], tryLocsList.forEach(pushTryEntry, this), this.reset(!0); } function values(iterable) { if (iterable) { var iteratorMethod = iterable[iteratorSymbol]; if (iteratorMethod) return iteratorMethod.call(iterable); if ("function" == typeof iterable.next) return iterable; if (!isNaN(iterable.length)) { var i = -1, next = function next() { for (; ++i < iterable.length;) { if (hasOwn.call(iterable, i)) return next.value = iterable[i], next.done = !1, next; } return next.value = undefined, next.done = !0, next; }; return next.next = next; } } return { next: doneResult }; } function doneResult() { return { value: undefined, done: !0 }; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, defineProperty(Gp, "constructor", { value: GeneratorFunctionPrototype, configurable: !0 }), defineProperty(GeneratorFunctionPrototype, "constructor", { value: GeneratorFunction, configurable: !0 }), GeneratorFunction.displayName = define(GeneratorFunctionPrototype, toStringTagSymbol, "GeneratorFunction"), exports.isGeneratorFunction = function (genFun) { var ctor = "function" == typeof genFun && genFun.constructor; return !!ctor && (ctor === GeneratorFunction || "GeneratorFunction" === (ctor.displayName || ctor.name)); }, exports.mark = function (genFun) { return Object.setPrototypeOf ? Object.setPrototypeOf(genFun, GeneratorFunctionPrototype) : (genFun.__proto__ = GeneratorFunctionPrototype, define(genFun, toStringTagSymbol, "GeneratorFunction")), genFun.prototype = Object.create(Gp), genFun; }, exports.awrap = function (arg) { return { __await: arg }; }, defineIteratorMethods(AsyncIterator.prototype), define(AsyncIterator.prototype, asyncIteratorSymbol, function () { return this; }), exports.AsyncIterator = AsyncIterator, exports.async = function (innerFn, outerFn, self, tryLocsList, PromiseImpl) { void 0 === PromiseImpl && (PromiseImpl = Promise); var iter = new AsyncIterator(wrap(innerFn, outerFn, self, tryLocsList), PromiseImpl); return exports.isGeneratorFunction(outerFn) ? iter : iter.next().then(function (result) { return result.done ? result.value : iter.next(); }); }, defineIteratorMethods(Gp), define(Gp, toStringTagSymbol, "Generator"), define(Gp, iteratorSymbol, function () { return this; }), define(Gp, "toString", function () { return "[object Generator]"; }), exports.keys = function (val) { var object = Object(val), keys = []; for (var key in object) { keys.push(key); } return keys.reverse(), function next() { for (; keys.length;) { var key = keys.pop(); if (key in object) return next.value = key, next.done = !1, next; } return next.done = !0, next; }; }, exports.values = values, Context.prototype = { constructor: Context, reset: function reset(skipTempReset) { if (this.prev = 0, this.next = 0, this.sent = this._sent = undefined, this.done = !1, this.delegate = null, this.method = "next", this.arg = undefined, this.tryEntries.forEach(resetTryEntry), !skipTempReset) for (var name in this) { "t" === name.charAt(0) && hasOwn.call(this, name) && !isNaN(+name.slice(1)) && (this[name] = undefined); } }, stop: function stop() { this.done = !0; var rootRecord = this.tryEntries[0].completion; if ("throw" === rootRecord.type) throw rootRecord.arg; return this.rval; }, dispatchException: function dispatchException(exception) { if (this.done) throw exception; var context = this; function handle(loc, caught) { return record.type = "throw", record.arg = exception, context.next = loc, caught && (context.method = "next", context.arg = undefined), !!caught; } for (var i = this.tryEntries.length - 1; i >= 0; --i) { var entry = this.tryEntries[i], record = entry.completion; if ("root" === entry.tryLoc) return handle("end"); if (entry.tryLoc <= this.prev) { var hasCatch = hasOwn.call(entry, "catchLoc"), hasFinally = hasOwn.call(entry, "finallyLoc"); if (hasCatch && hasFinally) { if (this.prev < entry.catchLoc) return handle(entry.catchLoc, !0); if (this.prev < entry.finallyLoc) return handle(entry.finallyLoc); } else if (hasCatch) { if (this.prev < entry.catchLoc) return handle(entry.catchLoc, !0); } else { if (!hasFinally) throw new Error("try statement without catch or finally"); if (this.prev < entry.finallyLoc) return handle(entry.finallyLoc); } } } }, abrupt: function abrupt(type, arg) { for (var i = this.tryEntries.length - 1; i >= 0; --i) { var entry = this.tryEntries[i]; if (entry.tryLoc <= this.prev && hasOwn.call(entry, "finallyLoc") && this.prev < entry.finallyLoc) { var finallyEntry = entry; break; } } finallyEntry && ("break" === type || "continue" === type) && finallyEntry.tryLoc <= arg && arg <= finallyEntry.finallyLoc && (finallyEntry = null); var record = finallyEntry ? finallyEntry.completion : {}; return record.type = type, record.arg = arg, finallyEntry ? (this.method = "next", this.next = finallyEntry.finallyLoc, ContinueSentinel) : this.complete(record); }, complete: function complete(record, afterLoc) { if ("throw" === record.type) throw record.arg; return "break" === record.type || "continue" === record.type ? this.next = record.arg : "return" === record.type ? (this.rval = this.arg = record.arg, this.method = "return", this.next = "end") : "normal" === record.type && afterLoc && (this.next = afterLoc), ContinueSentinel; }, finish: function finish(finallyLoc) { for (var i = this.tryEntries.length - 1; i >= 0; --i) { var entry = this.tryEntries[i]; if (entry.finallyLoc === finallyLoc) return this.complete(entry.completion, entry.afterLoc), resetTryEntry(entry), ContinueSentinel; } }, "catch": function _catch(tryLoc) { for (var i = this.tryEntries.length - 1; i >= 0; --i) { var entry = this.tryEntries[i]; if (entry.tryLoc === tryLoc) { var record = entry.completion; if ("throw" === record.type) { var thrown = record.arg; resetTryEntry(entry); } return thrown; } } throw new Error("illegal catch attempt"); }, delegateYield: function delegateYield(iterable, resultName, nextLoc) { return this.delegate = { iterator: values(iterable), resultName: resultName, nextLoc: nextLoc }, "next" === this.method && (this.arg = undefined), ContinueSentinel; } }, exports; }
function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { Promise.resolve(value).then(_next, _throw); } }
function _asyncToGenerator(fn) { return function () { var self = this, args = arguments; return new Promise(function (resolve, reject) { var gen = fn.apply(self, args); function _next(value) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "next", value); } function _throw(err) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "throw", err); } _next(undefined); }); }; }

// import { boxSizes } from 'Dummy Data/data'


var getPallets = function getPallets(store_url) {
  return /*#__PURE__*/function () {
    var _ref = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee(dispatch) {
      var _yield$axios$get, data;
      return _regeneratorRuntime().wrap(function _callee$(_context) {
        while (1) {
          switch (_context.prev = _context.next) {
            case 0:
              _context.prev = 0;
              dispatch((0,_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(false, null, 'loading'));
              _context.next = 4;
              return _index__WEBPACK_IMPORTED_MODULE_0__["default"].get('get_store_boxes_and_sbs_details', {
                params: {
                  store_url: store_url,
                  pallet: 1
                }
              });
            case 4:
              _yield$axios$get = _context.sent;
              data = _yield$axios$get.data;
              if (!data.error) {
                dispatch({
                  type: 'GET_PALLETS',
                  payload: data.data
                });
              }
              dispatch((0,_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(data.error, data.messsage, data.error ? 'error' : 'success'));
              _context.next = 14;
              break;
            case 10:
              _context.prev = 10;
              _context.t0 = _context["catch"](0);
              dispatch((0,_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(false, '', null));
              dispatch({
                type: 'GET_PALLETS',
                payload: {}
              });
            case 14:
            case "end":
              return _context.stop();
          }
        }
      }, _callee, null, [[0, 10]]);
    }));
    return function (_x) {
      return _ref.apply(this, arguments);
    };
  }();
};
var savePalletSettings = function savePalletSettings(settings, store_url, host) {
  return /*#__PURE__*/function () {
    var _ref2 = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee2(dispatch) {
      var sbs_details, _yield$axios$post, data, _data$data, url;
      return _regeneratorRuntime().wrap(function _callee2$(_context2) {
        while (1) {
          switch (_context2.prev = _context2.next) {
            case 0:
              _context2.prev = 0;
              dispatch((0,_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(false, null, 'loading'));
              sbs_details = {
                status: settings.status,
                capped_amount: settings.capped_amount,
                notification_email_address: settings.notification_email_address,
                store_url: store_url,
                pallet: 1
              };
              _context2.next = 5;
              return _index__WEBPACK_IMPORTED_MODULE_0__["default"].post('add_or_update_sbs_settings', sbs_details);
            case 5:
              _yield$axios$post = _context2.sent;
              data = _yield$axios$post.data;
              if (!data.error) {
                dispatch({
                  type: 'SAVE_PALLET_SETTINGS',
                  payload: settings
                });
                url = data === null || data === void 0 ? void 0 : (_data$data = data.data) === null || _data$data === void 0 ? void 0 : _data$data.update_capped_amount_url;
                if (url) {
                  setTimeout(function () {
                    if (window.top === window.self) {
                      window.location.assign(url);
                    } else {
                      (0,_utils_appBridge__WEBPACK_IMPORTED_MODULE_2__.appBridgeRedirect)({
                        shop: store_url,
                        host: host
                      }, 'REMOTE', url);
                    }
                  }, 1000);
                } else {
                  dispatch((0,_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(true, data.message, 'success'));
                }
              } else {
                dispatch((0,_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(data.error, data.message, 'error'));
              }
              _context2.next = 13;
              break;
            case 10:
              _context2.prev = 10;
              _context2.t0 = _context2["catch"](0);
              dispatch((0,_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(false, null, null));
            case 13:
            case "end":
              return _context2.stop();
          }
        }
      }, _callee2, null, [[0, 10]]);
    }));
    return function (_x2) {
      return _ref2.apply(this, arguments);
    };
  }();
};
var addPallet = function addPallet(box_size, store_url) {
  return /*#__PURE__*/function () {
    var _ref3 = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee3(dispatch) {
      var _yield$axios$post2, data, _data$data2, _data$data3, _data$data4, _data$data5;
      return _regeneratorRuntime().wrap(function _callee3$(_context3) {
        while (1) {
          switch (_context3.prev = _context3.next) {
            case 0:
              _context3.prev = 0;
              dispatch((0,_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(false, null, 'loading'));
              delete box_size['quantity'];
              delete box_size['product_id'];
              if (box_size['uuid']) {
                box_size['box_uuid'] = box_size['uuid'];
                delete box_size['uuid'];
              }
              _context3.next = 7;
              return _index__WEBPACK_IMPORTED_MODULE_0__["default"].post('add_or_update_box', _objectSpread(_objectSpread({}, box_size), {}, {
                store_url: store_url,
                pallet: 1
              }));
            case 7:
              _yield$axios$post2 = _context3.sent;
              data = _yield$axios$post2.data;
              if (!data.error) {
                if ((data === null || data === void 0 ? void 0 : (_data$data2 = data.data) === null || _data$data2 === void 0 ? void 0 : _data$data2.save) === 1) {
                  dispatch({
                    type: 'ADD_PALLET',
                    payload: _objectSpread(_objectSpread({}, box_size), {}, {
                      uuid: data === null || data === void 0 ? void 0 : (_data$data3 = data.data) === null || _data$data3 === void 0 ? void 0 : _data$data3.installed_provider_uuid
                    })
                  });
                } else {
                  dispatch({
                    type: 'UPDATE_PALLET',
                    payload: {
                      box_size: _objectSpread(_objectSpread({}, box_size), {}, {
                        uuid: data === null || data === void 0 ? void 0 : (_data$data4 = data.data) === null || _data$data4 === void 0 ? void 0 : _data$data4.installed_provider_uuid
                      }),
                      id: data === null || data === void 0 ? void 0 : (_data$data5 = data.data) === null || _data$data5 === void 0 ? void 0 : _data$data5.installed_provider_uuid,
                      type: 'pallets'
                    }
                  });
                }
                dispatch((0,_Locations__WEBPACK_IMPORTED_MODULE_1__.toggleModalDisplay)(false, ''));
              }
              dispatch((0,_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(true, data.message, data.error ? 'error' : 'success'));
              _context3.next = 17;
              break;
            case 13:
              _context3.prev = 13;
              _context3.t0 = _context3["catch"](0);
              console.error(_context3.t0);
              dispatch((0,_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(false, null, null));
            case 17:
            case "end":
              return _context3.stop();
          }
        }
      }, _callee3, null, [[0, 13]]);
    }));
    return function (_x3) {
      return _ref3.apply(this, arguments);
    };
  }();
};
var deletePallet = function deletePallet(_ref4, store_url) {
  var id = _ref4.id,
    type = _ref4.type;
  return /*#__PURE__*/function () {
    var _ref5 = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee4(dispatch) {
      var _yield$axios$post3, data;
      return _regeneratorRuntime().wrap(function _callee4$(_context4) {
        while (1) {
          switch (_context4.prev = _context4.next) {
            case 0:
              _context4.prev = 0;
              dispatch((0,_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(false, null, 'loading'));
              _context4.next = 4;
              return _index__WEBPACK_IMPORTED_MODULE_0__["default"].post('delete_box', {
                box_uuid: id,
                store_url: store_url
              });
            case 4:
              _yield$axios$post3 = _context4.sent;
              data = _yield$axios$post3.data;
              if (!data.error) {
                dispatch({
                  type: 'REMOVE_PALLET',
                  payload: {
                    id: id,
                    type: type
                  }
                });
                dispatch((0,_Locations__WEBPACK_IMPORTED_MODULE_1__.toggleModalDisplay)(false, ''));
              }
              dispatch((0,_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(true, data.message, data.error ? 'error' : 'success'));
              _context4.next = 14;
              break;
            case 10:
              _context4.prev = 10;
              _context4.t0 = _context4["catch"](0);
              console.error(_context4.t0);
              dispatch((0,_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(false, '', null));
            case 14:
            case "end":
              return _context4.stop();
          }
        }
      }, _callee4, null, [[0, 10]]);
    }));
    return function (_x4) {
      return _ref5.apply(this, arguments);
    };
  }();
};
var updatePallet = function updatePallet(box_size, store_url) {
  return /*#__PURE__*/function () {
    var _ref6 = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee5(dispatch) {
      return _regeneratorRuntime().wrap(function _callee5$(_context5) {
        while (1) {
          switch (_context5.prev = _context5.next) {
            case 0:
              try {} catch (err) {
                console.error(err);
              }
            case 1:
            case "end":
              return _context5.stop();
          }
        }
      }, _callee5);
    }));
    return function (_x5) {
      return _ref6.apply(this, arguments);
    };
  }();
};
var togglePalletAvailability = function togglePalletAvailability(box_uuid, available, store_url) {
  return /*#__PURE__*/function () {
    var _ref7 = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee6(dispatch) {
      var _yield$axios$post4, data;
      return _regeneratorRuntime().wrap(function _callee6$(_context6) {
        while (1) {
          switch (_context6.prev = _context6.next) {
            case 0:
              _context6.prev = 0;
              dispatch((0,_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(false, null, 'loading'));
              _context6.next = 4;
              return _index__WEBPACK_IMPORTED_MODULE_0__["default"].post('update_box_status', {
                box_uuid: box_uuid,
                available: available,
                store_url: store_url
              });
            case 4:
              _yield$axios$post4 = _context6.sent;
              data = _yield$axios$post4.data;
              if (!data.error) {
                dispatch({
                  type: 'TOGGLE_PALLET_AVAILABILITY',
                  payload: {
                    id: box_uuid,
                    available: available
                  }
                });
              }
              dispatch((0,_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(true, data.message, data.error ? 'error' : 'success'));
              _context6.next = 13;
              break;
            case 10:
              _context6.prev = 10;
              _context6.t0 = _context6["catch"](0);
              dispatch((0,_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(false, null, 'error'));
            case 13:
            case "end":
              return _context6.stop();
          }
        }
      }, _callee6, null, [[0, 10]]);
    }));
    return function (_x6) {
      return _ref7.apply(this, arguments);
    };
  }();
};

/***/ }),

/***/ "./resources/js/src/components/Pallets/AddPallet.js":
/*!**********************************************************!*\
  !*** ./resources/js/src/components/Pallets/AddPallet.js ***!
  \**********************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Modal/Modal.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Form/Form.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Checkbox/Checkbox.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Loading/Loading.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _utils_ModalComponent__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../utils/ModalComponent */ "./resources/js/src/utils/ModalComponent.js");
/* harmony import */ var _Constants_states__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../Constants/states */ "./resources/js/src/Constants/states.js");
/* harmony import */ var _components_PageSkeleton__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../components/PageSkeleton */ "./resources/js/src/components/PageSkeleton.js");
/* harmony import */ var _Actions_PalletsAction__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../Actions/PalletsAction */ "./resources/js/src/Actions/PalletsAction.js");
/* harmony import */ var _utils_helper__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../../utils/helper */ "./resources/js/src/utils/helper.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function _createForOfIteratorHelper(o, allowArrayLike) { var it = typeof Symbol !== "undefined" && o[Symbol.iterator] || o["@@iterator"]; if (!it) { if (Array.isArray(o) || (it = _unsupportedIterableToArray(o)) || allowArrayLike && o && typeof o.length === "number") { if (it) o = it; var i = 0; var F = function F() {}; return { s: F, n: function n() { if (i >= o.length) return { done: true }; return { done: false, value: o[i++] }; }, e: function e(_e) { throw _e; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var normalCompletion = true, didErr = false, err; return { s: function s() { it = it.call(o); }, n: function n() { var step = it.next(); normalCompletion = step.done; return step; }, e: function e(_e2) { didErr = true; err = _e2; }, f: function f() { try { if (!normalCompletion && it["return"] != null) it["return"](); } finally { if (didErr) throw err; } } }; }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }












var AddPallet = function AddPallet(_ref) {
  var _boxState$box_weight, _boxState$max_height, _boxState$max_weight;
  var boxState = _ref.boxState,
    setBoxState = _ref.setBoxState;
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    modal = _useSelector.modal,
    alertMessageType = _useSelector.alertMessageType,
    shopOrigin = _useSelector.shopOrigin;
  var _useSelector2 = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.boxSizes;
    }),
    boxSizeInfo = _useSelector2.boxSizeInfo,
    boxesType = _useSelector2.boxesType;
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useDispatch)();
  var handleBoxStateChange = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (name, val) {
    setBoxState(function (prevState) {
      return _objectSpread(_objectSpread({}, prevState), {}, _defineProperty({}, name, val));
    });
  }, [setBoxState]);
  var populateBoxValues = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (value) {
    var option = boxesType.find(function (type) {
      return type.id === +value;
    });
    if (option) {
      setBoxState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), {}, {
          name: option.box_code === 'MDB' ? '' : option.name,
          length: option.length,
          width: option.width,
          height: option.height,
          max_weight: option.max_weight,
          box_weight: option.box_weight
        });
      });
    } else {
      setBoxState(function (prevState) {
        return _objectSpread(_objectSpread(_objectSpread({}, _Constants_states__WEBPACK_IMPORTED_MODULE_4__["default"].boxSizesBoxes), prevState), {}, {
          fee: prevState.fee,
          available: prevState.available
        });
      });
    }
  }, [boxesType, setBoxState]);
  var validateFields = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    var fields = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : [];
    var type = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : '';
    var _iterator = _createForOfIteratorHelper(fields),
      _step;
    try {
      var _loop = function _loop() {
        var f = _step.value;
        var str = '',
          msg = '';
        if (type === 'product_box' && f === 'Weight') {
          f = 'Max weight';
          str = f.toLowerCase().trim().replaceAll(' ', '_');
          f = 'Weight';
        } else str = f.toLowerCase().trim().replaceAll(' ', '_');
        if (!boxState[str] || boxState[str] === null || boxState[str] === '') {
          if (f !== 'fee') {
            if (f === 'Name') f = 'Nickname';
            if (f === 'Box weight') f = 'Pallet weight';
            msg = f + ' is required.';
            dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_2__.dispatchAlert)(true, msg, 'error'));
            setTimeout(function () {
              dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_2__.dispatchAlert)(false, msg, 'error'));
            }, 2000);
            return {
              v: true
            };
          }
        } else if (boxState[str] && typeof +boxState[str] === 'number' && boxState[str] <= 0) {
          msg = f + ' must be greater than 0.';
          dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_2__.dispatchAlert)(true, msg, 'error'));
          setTimeout(function () {
            dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_2__.dispatchAlert)(false, msg, 'error'));
          }, 2000);
          return {
            v: true
          };
        }
      };
      for (_iterator.s(); !(_step = _iterator.n()).done;) {
        var _ret = _loop();
        if (_typeof(_ret) === "object") return _ret.v;
      }
    } catch (err) {
      _iterator.e(err);
    } finally {
      _iterator.f();
    }
    if (parseFloat(boxState['max_height']) < parseFloat(boxState['height'])) {
      dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_2__.dispatchAlert)(true, 'Max height must be greater than pallet height.', 'error'));
      setTimeout(function () {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_2__.dispatchAlert)(false, 'Max height must be greater than pallet height.', 'error'));
      }, 2000);
      return true;
    }
    if (parseFloat(boxState['max_weight']) < parseFloat(boxState['box_weight'])) {
      dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_2__.dispatchAlert)(true, 'Max weight must be greater than pallet weight.', 'error'));
      setTimeout(function () {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_2__.dispatchAlert)(false, 'Max weight must be greater than pallet weight.', 'error'));
      }, 2000);
      return true;
    }
    return false;
  }, [boxState, dispatch]);
  var addBox = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (box_type) {
    if (box_type === 'common') {
      var fields = ['Name', 'Length', 'Width', 'Height', 'Max height', 'Max weight', 'Box weight', 'fee'];
      if (!validateFields(fields, box_type)) dispatch((0,_Actions_PalletsAction__WEBPACK_IMPORTED_MODULE_6__.addPallet)(boxState, shopOrigin));
    }
  }, [boxState, dispatch, shopOrigin, validateFields]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_utils_ModalComponent__WEBPACK_IMPORTED_MODULE_3__["default"], {
      title: "Pallet Properties",
      type: "PALLET_MODAL",
      open: modal.open && modal.type === 'PALLET_MODAL',
      primaryAction: {
        content: 'Save',
        onAction: function onAction() {
          return addBox('common');
        },
        loading: modal.open && modal.type === 'PALLET_MODAL' && alertMessageType === 'loading',
        disabled: !boxState,
        id: 'box_save'
      },
      secondaryActions: [{
        content: 'Cancel',
        onAction: function onAction() {
          return dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_2__.toggleModalDisplay)(false, ''));
        }
      }],
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Modal.Section, {
        children: boxState && modal.type === 'PALLET_MODAL' ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.Form, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.FormLayout, {
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.FormLayout.Group, {
              children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.TextField, {
                label: "Nickname",
                value: boxState.name,
                onChange: function onChange(val) {
                  return handleBoxStateChange('name', val);
                },
                requiredIndicator: true
              })
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.FormLayout.Group, {
              children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.TextField, {
                label: "Length (in)",
                type: "text",
                min: 1,
                value: (boxState === null || boxState === void 0 ? void 0 : boxState.length.toString()) || '',
                onChange: function onChange(val) {
                  if ((0,_utils_helper__WEBPACK_IMPORTED_MODULE_7__.nonNegaiveValue)(val)) handleBoxStateChange('length', val);
                },
                requiredIndicator: true
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.TextField, {
                label: "Width (in)",
                type: "text",
                min: 1,
                value: (boxState === null || boxState === void 0 ? void 0 : boxState.width.toString()) || '',
                onChange: function onChange(val) {
                  if ((0,_utils_helper__WEBPACK_IMPORTED_MODULE_7__.nonNegaiveValue)(val)) handleBoxStateChange('width', val);
                },
                requiredIndicator: true
              })]
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.FormLayout.Group, {
              children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.TextField, {
                label: "Pallet height (in)",
                type: "text",
                min: 1,
                value: (boxState === null || boxState === void 0 ? void 0 : boxState.height.toString()) || '',
                onChange: function onChange(val) {
                  if ((0,_utils_helper__WEBPACK_IMPORTED_MODULE_7__.nonNegaiveValue)(val)) handleBoxStateChange('height', val);
                },
                requiredIndicator: true
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.TextField, {
                label: "Pallet weight (LBS)",
                value: (boxState === null || boxState === void 0 ? void 0 : (_boxState$box_weight = boxState.box_weight) === null || _boxState$box_weight === void 0 ? void 0 : _boxState$box_weight.toString()) || '',
                type: "text",
                min: 1,
                onChange: function onChange(val) {
                  if ((0,_utils_helper__WEBPACK_IMPORTED_MODULE_7__.nonNegaiveValue)(val)) handleBoxStateChange('box_weight', val);
                },
                requiredIndicator: true
              })]
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.FormLayout.Group, {
              children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.TextField, {
                label: "Max height (in)",
                type: "text",
                min: 1,
                value: (boxState === null || boxState === void 0 ? void 0 : (_boxState$max_height = boxState.max_height) === null || _boxState$max_height === void 0 ? void 0 : _boxState$max_height.toString()) || '',
                onChange: function onChange(val) {
                  if ((0,_utils_helper__WEBPACK_IMPORTED_MODULE_7__.nonNegaiveValue)(val)) handleBoxStateChange('max_height', val);
                },
                requiredIndicator: true
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.TextField, {
                label: "Max weight (LBS)",
                type: "text",
                min: 1,
                value: (boxState === null || boxState === void 0 ? void 0 : (_boxState$max_weight = boxState.max_weight) === null || _boxState$max_weight === void 0 ? void 0 : _boxState$max_weight.toString()) || '',
                onChange: function onChange(val) {
                  if ((0,_utils_helper__WEBPACK_IMPORTED_MODULE_7__.nonNegaiveValue)(val)) handleBoxStateChange('max_weight', val);
                },
                requiredIndicator: true
              })]
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.FormLayout.Group, {
              children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.Checkbox, {
                label: "Available",
                checked: boxState.available || false,
                onChange: function onChange(val) {
                  return handleBoxStateChange('available', val);
                }
              })
            })]
          })
        }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_components_PageSkeleton__WEBPACK_IMPORTED_MODULE_5__["default"], {
          small: true,
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Loading, {})
        })
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_utils_ModalComponent__WEBPACK_IMPORTED_MODULE_3__["default"], {
      title: "Delete Pallet",
      open: modal.open && modal.type === 'PALLET_DELETE',
      primaryAction: {
        content: 'Confirm',
        onAction: function onAction() {
          return dispatch((0,_Actions_PalletsAction__WEBPACK_IMPORTED_MODULE_6__.deletePallet)(boxSizeInfo, shopOrigin));
        },
        loading: alertMessageType === 'loading' && modal.open && modal.type === 'PALLET_DELETE'
      },
      secondaryActions: [{
        content: 'Cancel',
        onAction: function onAction() {
          return dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_2__.toggleModalDisplay)(false, ''));
        }
      }],
      type: "PALLET_DELETE",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Modal.Section, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)("h3", {
          children: "Are you sure you want to delete the pallet?"
        })
      })
    })]
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (AddPallet);

/***/ }),

/***/ "./resources/js/src/components/Pallets/Pallets.js":
/*!********************************************************!*\
  !*** ./resources/js/src/components/Pallets/Pallets.js ***!
  \********************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Page/Page.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Card/Card.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Checkbox/Checkbox.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Stack/Stack.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextStyle/TextStyle.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/DataTable/DataTable.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Loading/Loading.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _Constants_states__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../Constants/states */ "./resources/js/src/Constants/states.js");
/* harmony import */ var _Actions_PalletsAction__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../Actions/PalletsAction */ "./resources/js/src/Actions/PalletsAction.js");
/* harmony import */ var _components_PageSkeleton__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../components/PageSkeleton */ "./resources/js/src/components/PageSkeleton.js");
/* harmony import */ var _index__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../index */ "./resources/js/src/index.js");
/* harmony import */ var _AddPallet__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./AddPallet */ "./resources/js/src/components/Pallets/AddPallet.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function _regeneratorRuntime() { "use strict"; /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/facebook/regenerator/blob/main/LICENSE */ _regeneratorRuntime = function _regeneratorRuntime() { return exports; }; var exports = {}, Op = Object.prototype, hasOwn = Op.hasOwnProperty, defineProperty = Object.defineProperty || function (obj, key, desc) { obj[key] = desc.value; }, $Symbol = "function" == typeof Symbol ? Symbol : {}, iteratorSymbol = $Symbol.iterator || "@@iterator", asyncIteratorSymbol = $Symbol.asyncIterator || "@@asyncIterator", toStringTagSymbol = $Symbol.toStringTag || "@@toStringTag"; function define(obj, key, value) { return Object.defineProperty(obj, key, { value: value, enumerable: !0, configurable: !0, writable: !0 }), obj[key]; } try { define({}, ""); } catch (err) { define = function define(obj, key, value) { return obj[key] = value; }; } function wrap(innerFn, outerFn, self, tryLocsList) { var protoGenerator = outerFn && outerFn.prototype instanceof Generator ? outerFn : Generator, generator = Object.create(protoGenerator.prototype), context = new Context(tryLocsList || []); return defineProperty(generator, "_invoke", { value: makeInvokeMethod(innerFn, self, context) }), generator; } function tryCatch(fn, obj, arg) { try { return { type: "normal", arg: fn.call(obj, arg) }; } catch (err) { return { type: "throw", arg: err }; } } exports.wrap = wrap; var ContinueSentinel = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} var IteratorPrototype = {}; define(IteratorPrototype, iteratorSymbol, function () { return this; }); var getProto = Object.getPrototypeOf, NativeIteratorPrototype = getProto && getProto(getProto(values([]))); NativeIteratorPrototype && NativeIteratorPrototype !== Op && hasOwn.call(NativeIteratorPrototype, iteratorSymbol) && (IteratorPrototype = NativeIteratorPrototype); var Gp = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(IteratorPrototype); function defineIteratorMethods(prototype) { ["next", "throw", "return"].forEach(function (method) { define(prototype, method, function (arg) { return this._invoke(method, arg); }); }); } function AsyncIterator(generator, PromiseImpl) { function invoke(method, arg, resolve, reject) { var record = tryCatch(generator[method], generator, arg); if ("throw" !== record.type) { var result = record.arg, value = result.value; return value && "object" == _typeof(value) && hasOwn.call(value, "__await") ? PromiseImpl.resolve(value.__await).then(function (value) { invoke("next", value, resolve, reject); }, function (err) { invoke("throw", err, resolve, reject); }) : PromiseImpl.resolve(value).then(function (unwrapped) { result.value = unwrapped, resolve(result); }, function (error) { return invoke("throw", error, resolve, reject); }); } reject(record.arg); } var previousPromise; defineProperty(this, "_invoke", { value: function value(method, arg) { function callInvokeWithMethodAndArg() { return new PromiseImpl(function (resolve, reject) { invoke(method, arg, resolve, reject); }); } return previousPromise = previousPromise ? previousPromise.then(callInvokeWithMethodAndArg, callInvokeWithMethodAndArg) : callInvokeWithMethodAndArg(); } }); } function makeInvokeMethod(innerFn, self, context) { var state = "suspendedStart"; return function (method, arg) { if ("executing" === state) throw new Error("Generator is already running"); if ("completed" === state) { if ("throw" === method) throw arg; return doneResult(); } for (context.method = method, context.arg = arg;;) { var delegate = context.delegate; if (delegate) { var delegateResult = maybeInvokeDelegate(delegate, context); if (delegateResult) { if (delegateResult === ContinueSentinel) continue; return delegateResult; } } if ("next" === context.method) context.sent = context._sent = context.arg;else if ("throw" === context.method) { if ("suspendedStart" === state) throw state = "completed", context.arg; context.dispatchException(context.arg); } else "return" === context.method && context.abrupt("return", context.arg); state = "executing"; var record = tryCatch(innerFn, self, context); if ("normal" === record.type) { if (state = context.done ? "completed" : "suspendedYield", record.arg === ContinueSentinel) continue; return { value: record.arg, done: context.done }; } "throw" === record.type && (state = "completed", context.method = "throw", context.arg = record.arg); } }; } function maybeInvokeDelegate(delegate, context) { var methodName = context.method, method = delegate.iterator[methodName]; if (undefined === method) return context.delegate = null, "throw" === methodName && delegate.iterator["return"] && (context.method = "return", context.arg = undefined, maybeInvokeDelegate(delegate, context), "throw" === context.method) || "return" !== methodName && (context.method = "throw", context.arg = new TypeError("The iterator does not provide a '" + methodName + "' method")), ContinueSentinel; var record = tryCatch(method, delegate.iterator, context.arg); if ("throw" === record.type) return context.method = "throw", context.arg = record.arg, context.delegate = null, ContinueSentinel; var info = record.arg; return info ? info.done ? (context[delegate.resultName] = info.value, context.next = delegate.nextLoc, "return" !== context.method && (context.method = "next", context.arg = undefined), context.delegate = null, ContinueSentinel) : info : (context.method = "throw", context.arg = new TypeError("iterator result is not an object"), context.delegate = null, ContinueSentinel); } function pushTryEntry(locs) { var entry = { tryLoc: locs[0] }; 1 in locs && (entry.catchLoc = locs[1]), 2 in locs && (entry.finallyLoc = locs[2], entry.afterLoc = locs[3]), this.tryEntries.push(entry); } function resetTryEntry(entry) { var record = entry.completion || {}; record.type = "normal", delete record.arg, entry.completion = record; } function Context(tryLocsList) { this.tryEntries = [{ tryLoc: "root" }], tryLocsList.forEach(pushTryEntry, this), this.reset(!0); } function values(iterable) { if (iterable) { var iteratorMethod = iterable[iteratorSymbol]; if (iteratorMethod) return iteratorMethod.call(iterable); if ("function" == typeof iterable.next) return iterable; if (!isNaN(iterable.length)) { var i = -1, next = function next() { for (; ++i < iterable.length;) { if (hasOwn.call(iterable, i)) return next.value = iterable[i], next.done = !1, next; } return next.value = undefined, next.done = !0, next; }; return next.next = next; } } return { next: doneResult }; } function doneResult() { return { value: undefined, done: !0 }; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, defineProperty(Gp, "constructor", { value: GeneratorFunctionPrototype, configurable: !0 }), defineProperty(GeneratorFunctionPrototype, "constructor", { value: GeneratorFunction, configurable: !0 }), GeneratorFunction.displayName = define(GeneratorFunctionPrototype, toStringTagSymbol, "GeneratorFunction"), exports.isGeneratorFunction = function (genFun) { var ctor = "function" == typeof genFun && genFun.constructor; return !!ctor && (ctor === GeneratorFunction || "GeneratorFunction" === (ctor.displayName || ctor.name)); }, exports.mark = function (genFun) { return Object.setPrototypeOf ? Object.setPrototypeOf(genFun, GeneratorFunctionPrototype) : (genFun.__proto__ = GeneratorFunctionPrototype, define(genFun, toStringTagSymbol, "GeneratorFunction")), genFun.prototype = Object.create(Gp), genFun; }, exports.awrap = function (arg) { return { __await: arg }; }, defineIteratorMethods(AsyncIterator.prototype), define(AsyncIterator.prototype, asyncIteratorSymbol, function () { return this; }), exports.AsyncIterator = AsyncIterator, exports.async = function (innerFn, outerFn, self, tryLocsList, PromiseImpl) { void 0 === PromiseImpl && (PromiseImpl = Promise); var iter = new AsyncIterator(wrap(innerFn, outerFn, self, tryLocsList), PromiseImpl); return exports.isGeneratorFunction(outerFn) ? iter : iter.next().then(function (result) { return result.done ? result.value : iter.next(); }); }, defineIteratorMethods(Gp), define(Gp, toStringTagSymbol, "Generator"), define(Gp, iteratorSymbol, function () { return this; }), define(Gp, "toString", function () { return "[object Generator]"; }), exports.keys = function (val) { var object = Object(val), keys = []; for (var key in object) { keys.push(key); } return keys.reverse(), function next() { for (; keys.length;) { var key = keys.pop(); if (key in object) return next.value = key, next.done = !1, next; } return next.done = !0, next; }; }, exports.values = values, Context.prototype = { constructor: Context, reset: function reset(skipTempReset) { if (this.prev = 0, this.next = 0, this.sent = this._sent = undefined, this.done = !1, this.delegate = null, this.method = "next", this.arg = undefined, this.tryEntries.forEach(resetTryEntry), !skipTempReset) for (var name in this) { "t" === name.charAt(0) && hasOwn.call(this, name) && !isNaN(+name.slice(1)) && (this[name] = undefined); } }, stop: function stop() { this.done = !0; var rootRecord = this.tryEntries[0].completion; if ("throw" === rootRecord.type) throw rootRecord.arg; return this.rval; }, dispatchException: function dispatchException(exception) { if (this.done) throw exception; var context = this; function handle(loc, caught) { return record.type = "throw", record.arg = exception, context.next = loc, caught && (context.method = "next", context.arg = undefined), !!caught; } for (var i = this.tryEntries.length - 1; i >= 0; --i) { var entry = this.tryEntries[i], record = entry.completion; if ("root" === entry.tryLoc) return handle("end"); if (entry.tryLoc <= this.prev) { var hasCatch = hasOwn.call(entry, "catchLoc"), hasFinally = hasOwn.call(entry, "finallyLoc"); if (hasCatch && hasFinally) { if (this.prev < entry.catchLoc) return handle(entry.catchLoc, !0); if (this.prev < entry.finallyLoc) return handle(entry.finallyLoc); } else if (hasCatch) { if (this.prev < entry.catchLoc) return handle(entry.catchLoc, !0); } else { if (!hasFinally) throw new Error("try statement without catch or finally"); if (this.prev < entry.finallyLoc) return handle(entry.finallyLoc); } } } }, abrupt: function abrupt(type, arg) { for (var i = this.tryEntries.length - 1; i >= 0; --i) { var entry = this.tryEntries[i]; if (entry.tryLoc <= this.prev && hasOwn.call(entry, "finallyLoc") && this.prev < entry.finallyLoc) { var finallyEntry = entry; break; } } finallyEntry && ("break" === type || "continue" === type) && finallyEntry.tryLoc <= arg && arg <= finallyEntry.finallyLoc && (finallyEntry = null); var record = finallyEntry ? finallyEntry.completion : {}; return record.type = type, record.arg = arg, finallyEntry ? (this.method = "next", this.next = finallyEntry.finallyLoc, ContinueSentinel) : this.complete(record); }, complete: function complete(record, afterLoc) { if ("throw" === record.type) throw record.arg; return "break" === record.type || "continue" === record.type ? this.next = record.arg : "return" === record.type ? (this.rval = this.arg = record.arg, this.method = "return", this.next = "end") : "normal" === record.type && afterLoc && (this.next = afterLoc), ContinueSentinel; }, finish: function finish(finallyLoc) { for (var i = this.tryEntries.length - 1; i >= 0; --i) { var entry = this.tryEntries[i]; if (entry.finallyLoc === finallyLoc) return this.complete(entry.completion, entry.afterLoc), resetTryEntry(entry), ContinueSentinel; } }, "catch": function _catch(tryLoc) { for (var i = this.tryEntries.length - 1; i >= 0; --i) { var entry = this.tryEntries[i]; if (entry.tryLoc === tryLoc) { var record = entry.completion; if ("throw" === record.type) { var thrown = record.arg; resetTryEntry(entry); } return thrown; } } throw new Error("illegal catch attempt"); }, delegateYield: function delegateYield(iterable, resultName, nextLoc) { return this.delegate = { iterator: values(iterable), resultName: resultName, nextLoc: nextLoc }, "next" === this.method && (this.arg = undefined), ContinueSentinel; } }, exports; }
function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { Promise.resolve(value).then(_next, _throw); } }
function _asyncToGenerator(fn) { return function () { var self = this, args = arguments; return new Promise(function (resolve, reject) { var gen = fn.apply(self, args); function _next(value) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "next", value); } function _throw(err) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "throw", err); } _next(undefined); }); }; }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
function _iterableToArrayLimit(arr, i) { var _i = null == arr ? null : "undefined" != typeof Symbol && arr[Symbol.iterator] || arr["@@iterator"]; if (null != _i) { var _s, _e, _x, _r, _arr = [], _n = !0, _d = !1; try { if (_x = (_i = _i.call(arr)).next, 0 === i) { if (Object(_i) !== _i) return; _n = !1; } else for (; !(_n = (_s = _x.call(_i)).done) && (_arr.push(_s.value), _arr.length !== i); _n = !0) { ; } } catch (err) { _d = !0, _e = err; } finally { try { if (!_n && null != _i["return"] && (_r = _i["return"](), Object(_r) !== _r)) return; } finally { if (_d) throw _e; } } return _arr; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }












var rowTypes = ['text', 'numeric', 'numeric', 'numeric', 'numeric', 'numeric', 'numeric', 'text', 'text'];
var headings = ['Nickname', 'Length (in)', 'Width (in)', 'Max Height (in)', 'Pallet Height (in)', 'Max Weight (LBS)', 'Pallet Weight (LBS)', 'Available', 'Action'];
var Pallets = function Pallets() {
  var _Number, _Number2, _Number3, _state$capped_amount;
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(_Constants_states__WEBPACK_IMPORTED_MODULE_3__["default"].boxSizesSettings),
    _useState2 = _slicedToArray(_useState, 2),
    state = _useState2[0],
    setState = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(_Constants_states__WEBPACK_IMPORTED_MODULE_3__["default"].pallets),
    _useState4 = _slicedToArray(_useState3, 2),
    boxState = _useState4[0],
    setBoxState = _useState4[1];
  var _useState5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState6 = _slicedToArray(_useState5, 2),
    loaderId = _useState6[0],
    setLoaderId = _useState6[1];
  var _useState7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState8 = _slicedToArray(_useState7, 2),
    capAmoReadOnly = _useState8[0],
    setCapAmoReadOnly = _useState8[1];
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_2__.useSelector)(function (state) {
      return state.app;
    }),
    modal = _useSelector.modal,
    alertMessageType = _useSelector.alertMessageType,
    shopOrigin = _useSelector.shopOrigin,
    host = _useSelector.host;
  var _useSelector2 = (0,react_redux__WEBPACK_IMPORTED_MODULE_2__.useSelector)(function (state) {
      return state.pallets;
    }),
    pallets = _useSelector2.pallets,
    palletSettings = _useSelector2.palletSettings;
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_2__.useDispatch)();
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (!pallets || !palletSettings) {
      dispatch((0,_Actions_PalletsAction__WEBPACK_IMPORTED_MODULE_4__.getPallets)(shopOrigin));
    }
    if (palletSettings) {
      setState(function (prevState) {
        return _objectSpread(_objectSpread(_objectSpread({}, prevState), palletSettings), {}, {
          capped_amount: palletSettings.capped_amount === 0 ? '60' : palletSettings.capped_amount
        });
      });
      setCapAmoReadOnly(+palletSettings.capped_amount === 0);
      dispatch({
        type: 'TOGGLE_BOX_SIZE_STATUS',
        payload: (palletSettings === null || palletSettings === void 0 ? void 0 : palletSettings.status) === 1 ? true : false
      });
    }
  }, [pallets, palletSettings, dispatch, shopOrigin]);
  var handleStateChange = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (name, val) {
    setState(function (prevState) {
      return _objectSpread(_objectSpread({}, prevState), {}, _defineProperty({}, name, val));
    });
  }, []);
  var validateCappedAmount = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    if (!state.capped_amount || state.capped_amount === null) {
      dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(true, 'Capped amount can not be null.', 'error'));
      return false;
    }
    if (state.capped_amount.length) {
      if (state.capped_amount < (palletSettings === null || palletSettings === void 0 ? void 0 : palletSettings.capped_amount) || state.capped_amount <= 0) {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(true, "The amount entered cannot be less than $".concat(palletSettings === null || palletSettings === void 0 ? void 0 : palletSettings.capped_amount, "."), 'error'));
        return false;
      }
      var format = /[`!@#$%^&*()_+\-=[\]{};':"\\|,<>/?~a-zA-Z]/;
      if (format.test(state.capped_amount.toString())) {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(true, 'Invalid capped amount.', 'error'));
        return false;
      }
      if (state.capped_amount.includes('.') && state.capped_amount.split('.')[1].length > 2) {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(true, 'Only two decimal places are allowed.', 'error'));
        return false;
      }
    }
    return true;
  }, [palletSettings === null || palletSettings === void 0 ? void 0 : palletSettings.capped_amount, dispatch, state.capped_amount]);
  var boxSizeSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    if (validateCappedAmount()) {
      dispatch({
        type: 'TOGGLE_BOX_SIZE_STATUS',
        payload: state.status === 1 ? true : false
      });
      dispatch((0,_Actions_PalletsAction__WEBPACK_IMPORTED_MODULE_4__.savePalletSettings)(state, shopOrigin, host));
    }
  }, [dispatch, host, shopOrigin, state, validateCappedAmount]);
  var editBoxSize = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)( /*#__PURE__*/function () {
    var _ref = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee(box_uuid) {
      var _yield$axios$get, data;
      return _regeneratorRuntime().wrap(function _callee$(_context) {
        while (1) {
          switch (_context.prev = _context.next) {
            case 0:
              setBoxState(null);
              _context.prev = 1;
              dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(false, null, 'loading'));
              _context.next = 5;
              return _index__WEBPACK_IMPORTED_MODULE_6__["default"].get('get_box_detail', {
                params: {
                  box_uuid: box_uuid,
                  store_url: shopOrigin
                }
              });
            case 5:
              _yield$axios$get = _context.sent;
              data = _yield$axios$get.data;
              if (!data.error) {
                setBoxState(_objectSpread(_objectSpread({}, _Constants_states__WEBPACK_IMPORTED_MODULE_3__["default"].pallets), data.data.box_detail));
              }
              dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(data.error, data.message, data.error ? 'error' : 'success'));
              _context.next = 16;
              break;
            case 11:
              _context.prev = 11;
              _context.t0 = _context["catch"](1);
              console.error(_context.t0);
              dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_1__.dispatchAlert)(false, '', null));
              setBoxState(_Constants_states__WEBPACK_IMPORTED_MODULE_3__["default"].pallets);
            case 16:
            case "end":
              return _context.stop();
          }
        }
      }, _callee, null, [[1, 11]]);
    }));
    return function (_x2) {
      return _ref.apply(this, arguments);
    };
  }(), [dispatch, shopOrigin]);
  var listActions = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    var type = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : '';
    var box_uuid = arguments.length > 1 ? arguments[1] : undefined;
    var product_id = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : null;
    return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)("div", {
      className: "action-inline",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Button, {
        plain: true,
        onClick: function onClick() {
          dispatch({
            type: 'SET_BOX_SIZE_ID',
            payload: {
              id: box_uuid,
              type: type,
              product_id: product_id
            }
          });
          editBoxSize(box_uuid);
          dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_1__.toggleModalDisplay)(true, 'PALLET_MODAL'));
        },
        children: ["Edit", ' ']
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)("span", {
        className: "add-space-bw",
        children: " | "
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Button, {
        plain: true,
        destructive: true,
        onClick: function onClick() {
          dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_1__.toggleModalDisplay)(true, 'PALLET_DELETE'));
          dispatch({
            type: 'SET_BOX_SIZE_ID',
            payload: {
              id: box_uuid,
              type: type
            }
          });
        },
        children: "Delete"
      })]
    });
  }, [dispatch, editBoxSize]);
  var formatRowsData = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (type) {
    var product_id = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : null;
    if (type === 'boxes') {
      return pallets.map(function (_ref2) {
        var name = _ref2.name,
          uuid = _ref2.uuid,
          length = _ref2.length,
          width = _ref2.width,
          max_height = _ref2.max_height,
          height = _ref2.height,
          max_weight = _ref2.max_weight,
          box_weight = _ref2.box_weight,
          available = _ref2.available;
        return [name, length, width, max_height, height, max_weight, box_weight, /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Button, {
          plain: true,
          onClick: function onClick() {
            setLoaderId(uuid);
            dispatch((0,_Actions_PalletsAction__WEBPACK_IMPORTED_MODULE_4__.togglePalletAvailability)(uuid, available ? false : true, shopOrigin));
          },
          loading: !modal.open && alertMessageType === 'loading' && loaderId === uuid,
          children: available ? 'Yes' : 'No'
        }), listActions('pallets', uuid)];
      });
    } else {
      return type.map(function (_ref3) {
        var quantity = _ref3.quantity,
          name = _ref3.name,
          uuid = _ref3.uuid,
          length = _ref3.length,
          width = _ref3.width,
          height = _ref3.height,
          max_weight = _ref3.max_weight;
        return [quantity, name, length, width, height, max_weight, listActions('productBoxes', uuid, product_id)];
      });
    }
  }, [alertMessageType, pallets, dispatch, listActions, loaderId, modal.open, shopOrigin]);
  return palletSettings && pallets ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.Page, {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Card, {
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Card.Section, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.FormLayout, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.Checkbox, {
            label: "Enable",
            checked: state.status === 1 ? true : false,
            onChange: function onChange(val) {
              handleStateChange('status', !val ? 0 : 1);
            }
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Stack, {
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Stack.Item, {
              children: "Current usage:"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Stack.Item, {
              children: ["$", (_Number = Number(palletSettings === null || palletSettings === void 0 ? void 0 : palletSettings.capped_amount_balance_used)) === null || _Number === void 0 ? void 0 : _Number.toFixed(2), ' ', "/ $", (_Number2 = Number(palletSettings === null || palletSettings === void 0 ? void 0 : palletSettings.capped_amount)) === null || _Number2 === void 0 ? void 0 : _Number2.toFixed(2)]
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Stack.Item, {
              children: ["(", (_Number3 = Number(palletSettings === null || palletSettings === void 0 ? void 0 : palletSettings.percentage_of_usage)) === null || _Number3 === void 0 ? void 0 : _Number3.toFixed(2), "%)"]
            })]
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Stack, {
            distribution: "leading",
            alignment: "center",
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Stack.Item, {
              children: "Capped amount:"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Stack.Item, {
              children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Stack, {
                alignment: "center",
                children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Stack.Item, {
                  children: "$"
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Stack.Item, {
                  children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_15__.TextField, {
                    type: "text",
                    label: "",
                    value: (palletSettings && +palletSettings.capped_amount === 0 ? '60' : state === null || state === void 0 ? void 0 : (_state$capped_amount = state.capped_amount) === null || _state$capped_amount === void 0 ? void 0 : _state$capped_amount.toString()) || '',
                    onChange: function onChange(val) {
                      if (val.length < 8) handleStateChange('capped_amount', val);
                    },
                    readOnly: capAmoReadOnly
                  })
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Stack.Item, {
                  children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_16__.TextStyle, {
                    variation: "subdued",
                    children: ["Cost: ", palletSettings === null || palletSettings === void 0 ? void 0 : palletSettings.usage_charge_desc]
                  })
                })]
              })
            })]
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Stack, {
            distribution: "leading",
            alignment: "center",
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Stack.Item, {
              children: "Notification email address:"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Stack.Item, {
              children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Stack, {
                alignment: "center",
                children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Stack.Item, {
                  children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_15__.TextField, {
                    type: "email",
                    label: "",
                    value: state.notification_email_address || '',
                    onChange: function onChange(val) {
                      return handleStateChange('notification_email_address', val);
                    }
                  })
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Stack.Item, {
                  children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_16__.TextStyle, {
                    variation: "subdued",
                    children: ["To notify when", ' ', palletSettings === null || palletSettings === void 0 ? void 0 : palletSettings.notify_on_cap_amount_perc_usage, "% of the capped amount has been used."]
                  })
                })]
              })
            })]
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Stack, {
            distribution: "trailing",
            alignment: "center",
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Button, {
              primary: true,
              loading: !modal.open && alertMessageType === 'loading' && loaderId === 'save',
              onClick: function onClick() {
                setLoaderId('save');
                boxSizeSubmit();
              },
              children: "Save"
            })
          })]
        })
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Card.Section, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.FormLayout, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Stack, {
            distribution: "trailing",
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Button, {
              primary: true,
              onClick: function onClick() {
                setBoxState(_Constants_states__WEBPACK_IMPORTED_MODULE_3__["default"].boxSizesBoxes);
                dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_1__.toggleModalDisplay)(true, 'PALLET_MODAL'));
              },
              children: "Add Pallet"
            })
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_AddPallet__WEBPACK_IMPORTED_MODULE_7__["default"], {
            boxState: boxState,
            setBoxState: setBoxState
          }), pallets && pallets.length > 0 && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_17__.DataTable, {
            columnContentTypes: rowTypes,
            headings: headings,
            rows: formatRowsData('boxes')
          })]
        })
      })]
    })
  }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_components_PageSkeleton__WEBPACK_IMPORTED_MODULE_5__["default"], {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_18__.Loading, {})
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Pallets);

/***/ })

}]);