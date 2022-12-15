(self["webpackChunk"] = self["webpackChunk"] || []).push([["resources_js_src_components_RendorProvider_js"],{

/***/ "./node_modules/@shopify/polaris/dist/esm/components/BulkActions/BulkActions.js":
/*!**************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/BulkActions/BulkActions.js ***!
  \**************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "BulkActions": () => (/* binding */ BulkActions)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var lodash_debounce__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! lodash/debounce */ "./node_modules/lodash/debounce.js");
/* harmony import */ var lodash_debounce__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(lodash_debounce__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _EventListener_EventListener_js__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! ../EventListener/EventListener.js */ "./node_modules/@shopify/polaris/dist/esm/components/EventListener/EventListener.js");
/* harmony import */ var _utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! ../../utilities/i18n/hooks.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/i18n/hooks.js");
/* harmony import */ var _shopify_polaris_tokens__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @shopify/polaris-tokens */ "./node_modules/@shopify/polaris-tokens/dist/index.esm.js");
/* harmony import */ var _utilities_css_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../utilities/css.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/css.js");
/* harmony import */ var _Popover_Popover_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../Popover/Popover.js */ "./node_modules/@shopify/polaris/dist/esm/components/Popover/Popover.js");
/* harmony import */ var _ActionList_ActionList_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ../ActionList/ActionList.js */ "./node_modules/@shopify/polaris/dist/esm/components/ActionList/ActionList.js");
/* harmony import */ var _Button_Button_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../Button/Button.js */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _ButtonGroup_ButtonGroup_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! ../ButtonGroup/ButtonGroup.js */ "./node_modules/@shopify/polaris/dist/esm/components/ButtonGroup/ButtonGroup.js");
/* harmony import */ var react_transition_group__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! react-transition-group */ "./node_modules/react-transition-group/esm/Transition.js");
/* harmony import */ var react_transition_group__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! react-transition-group */ "./node_modules/react-transition-group/esm/CSSTransition.js");
/* harmony import */ var _utilities_clamp_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../utilities/clamp.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/clamp.js");
/* harmony import */ var _CheckableButton_CheckableButton_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! ../CheckableButton/CheckableButton.js */ "./node_modules/@shopify/polaris/dist/esm/components/CheckableButton/CheckableButton.js");
/* harmony import */ var _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./BulkActions.scss.js */ "./node_modules/@shopify/polaris/dist/esm/components/BulkActions/BulkActions.scss.js");
/* harmony import */ var _components_BulkActionButton_BulkActionButton_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ./components/BulkActionButton/BulkActionButton.js */ "./node_modules/@shopify/polaris/dist/esm/components/BulkActions/components/BulkActionButton/BulkActionButton.js");
















const MAX_PROMOTED_ACTIONS = 2;
const slideClasses = {
  appear: (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_3__.classNames)(_BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Slide, _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"]["Slide-appear"]),
  appearActive: (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_3__.classNames)(_BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Slide, _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"]["Slide-appearing"]),
  enter: (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_3__.classNames)(_BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Slide, _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"]["Slide-enter"]),
  enterActive: (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_3__.classNames)(_BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Slide, _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"]["Slide-entering"]),
  exit: (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_3__.classNames)(_BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Slide, _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"]["Slide-exit"])
};

class BulkActionsInner extends react__WEBPACK_IMPORTED_MODULE_0__.PureComponent {
  constructor(...args) {
    super(...args);
    this.state = {
      smallScreenPopoverVisible: false,
      largeScreenPopoverVisible: false,
      containerWidth: 0,
      measuring: true
    };
    this.containerNode = null;
    this.largeScreenButtonsNode = null;
    this.moreActionsNode = null;
    this.checkableWrapperNode = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createRef)();
    this.largeScreenGroupNode = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createRef)();
    this.smallScreenGroupNode = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createRef)();
    this.promotedActionsWidths = [];
    this.bulkActionsWidth = 0;
    this.addedMoreActionsWidthForMeasuring = 0;
    this.handleResize = lodash_debounce__WEBPACK_IMPORTED_MODULE_1___default()(() => {
      const {
        smallScreenPopoverVisible,
        largeScreenPopoverVisible
      } = this.state;

      if (this.containerNode) {
        const containerWidth = this.containerNode.getBoundingClientRect().width;

        if (containerWidth > 0) {
          this.setState({
            containerWidth
          });
        }
      }

      if (smallScreenPopoverVisible || largeScreenPopoverVisible) {
        this.setState({
          smallScreenPopoverVisible: false,
          largeScreenPopoverVisible: false
        });
      }
    }, 50, {
      trailing: true
    });

    this.setLargeScreenButtonsNode = node => {
      this.largeScreenButtonsNode = node;
    };

    this.setContainerNode = node => {
      this.containerNode = node;
    };

    this.setMoreActionsNode = node => {
      this.moreActionsNode = node;
    };

    this.setSelectMode = val => {
      const {
        onSelectModeToggle
      } = this.props;

      if (onSelectModeToggle) {
        onSelectModeToggle(val);
      }
    };

    this.toggleSmallScreenPopover = () => {
      if (this.props.onMoreActionPopoverToggle) {
        this.props.onMoreActionPopoverToggle(this.state.smallScreenPopoverVisible);
      }

      this.setState(({
        smallScreenPopoverVisible
      }) => ({
        smallScreenPopoverVisible: !smallScreenPopoverVisible
      }));
    };

    this.toggleLargeScreenPopover = () => {
      if (this.props.onMoreActionPopoverToggle) {
        this.props.onMoreActionPopoverToggle(this.state.largeScreenPopoverVisible);
      }

      this.setState(({
        largeScreenPopoverVisible
      }) => ({
        largeScreenPopoverVisible: !largeScreenPopoverVisible
      }));
    };

    this.handleMeasurement = width => {
      const {
        measuring
      } = this.state;

      if (measuring) {
        this.promotedActionsWidths.push(width);
      }
    };
  }

  numberOfPromotedActionsToRender() {
    const {
      promotedActions
    } = this.props;
    const {
      containerWidth,
      measuring
    } = this.state;

    if (!promotedActions) {
      return 0;
    }

    if (containerWidth >= this.bulkActionsWidth || measuring) {
      return promotedActions.length;
    }

    let sufficientSpace = false;
    let counter = promotedActions.length - 1;
    let totalWidth = 0;

    while (!sufficientSpace && counter >= 0) {
      totalWidth += this.promotedActionsWidths[counter];
      const widthWithRemovedAction = this.bulkActionsWidth - totalWidth + this.addedMoreActionsWidthForMeasuring;

      if (containerWidth >= widthWithRemovedAction) {
        sufficientSpace = true;
      } else {
        counter--;
      }
    }

    return (0,_utilities_clamp_js__WEBPACK_IMPORTED_MODULE_5__.clamp)(counter, 0, promotedActions.length);
  }

  hasActions() {
    const {
      promotedActions,
      actions
    } = this.props;
    return Boolean(promotedActions && promotedActions.length > 0 || actions && actions.length > 0);
  }

  actionSections() {
    const {
      actions
    } = this.props;

    if (!actions || actions.length === 0) {
      return;
    }

    if (instanceOfBulkActionListSectionArray(actions)) {
      return actions;
    }

    if (instanceOfBulkActionArray(actions)) {
      return [{
        items: actions
      }];
    }
  } // eslint-disable-next-line @typescript-eslint/member-ordering


  componentDidMount() {
    const {
      actions,
      promotedActions
    } = this.props;

    if (promotedActions && !actions && this.moreActionsNode) {
      this.addedMoreActionsWidthForMeasuring = this.moreActionsNode.getBoundingClientRect().width;
    }

    this.bulkActionsWidth = this.largeScreenButtonsNode ? this.largeScreenButtonsNode.getBoundingClientRect().width - this.addedMoreActionsWidthForMeasuring : 0;

    if (this.containerNode) {
      this.setState({
        containerWidth: this.containerNode.getBoundingClientRect().width,
        measuring: false
      });
    }
  } // eslint-disable-next-line @typescript-eslint/member-ordering


  render() {
    const {
      selectMode,
      accessibilityLabel,
      label = '',
      onToggleAll,
      selected,
      smallScreen,
      disabled,
      promotedActions,
      paginatedSelectAllText = null,
      paginatedSelectAllAction,
      i18n
    } = this.props;
    const actionSections = this.actionSections();

    if (promotedActions && promotedActions.length > MAX_PROMOTED_ACTIONS) {
      // eslint-disable-next-line no-console
      console.warn(i18n.translate('Polaris.ResourceList.BulkActions.warningMessage', {
        maxPromotedActions: MAX_PROMOTED_ACTIONS
      }));
    }

    const {
      smallScreenPopoverVisible,
      largeScreenPopoverVisible,
      measuring
    } = this.state;
    const paginatedSelectAllActionMarkup = paginatedSelectAllAction ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Button_Button_js__WEBPACK_IMPORTED_MODULE_6__.Button, {
      onClick: paginatedSelectAllAction.onAction,
      plain: true,
      disabled: disabled
    }, paginatedSelectAllAction.content) : null;
    const paginatedSelectAllTextMarkup = paginatedSelectAllText && paginatedSelectAllAction ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("span", {
      "aria-live": "polite"
    }, paginatedSelectAllText) : paginatedSelectAllText;
    const paginatedSelectAllMarkup = paginatedSelectAllActionMarkup || paginatedSelectAllTextMarkup ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      className: _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].PaginatedSelectAll
    }, paginatedSelectAllTextMarkup, " ", paginatedSelectAllActionMarkup) : null;
    const cancelButton = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Button_Button_js__WEBPACK_IMPORTED_MODULE_6__.Button, {
      onClick: this.setSelectMode.bind(this, false),
      disabled: disabled
    }, i18n.translate('Polaris.Common.cancel'));
    const numberOfPromotedActionsToRender = this.numberOfPromotedActionsToRender();
    const allActionsPopover = this.hasActions() ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      className: _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Popover,
      ref: this.setMoreActionsNode
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Popover_Popover_js__WEBPACK_IMPORTED_MODULE_7__.Popover, {
      active: smallScreenPopoverVisible,
      activator: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_components_BulkActionButton_BulkActionButton_js__WEBPACK_IMPORTED_MODULE_8__.BulkActionButton, {
        disclosure: true,
        onAction: this.toggleSmallScreenPopover,
        content: i18n.translate('Polaris.ResourceList.BulkActions.actionsActivatorLabel'),
        disabled: disabled,
        indicator: this.isNewBadgeInBadgeActions()
      }),
      onClose: this.toggleSmallScreenPopover
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_ActionList_ActionList_js__WEBPACK_IMPORTED_MODULE_9__.ActionList, {
      items: promotedActions,
      sections: actionSections,
      onActionAnyItem: this.toggleSmallScreenPopover
    }))) : null;
    const promotedActionsMarkup = promotedActions && numberOfPromotedActionsToRender > 0 ? [...promotedActions].slice(0, numberOfPromotedActionsToRender).map((action, index) => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_components_BulkActionButton_BulkActionButton_js__WEBPACK_IMPORTED_MODULE_8__.BulkActionButton, Object.assign({
      disabled: disabled
    }, action, {
      key: index,
      handleMeasurement: this.handleMeasurement
    }))) : null;
    const rolledInPromotedActions = promotedActions && numberOfPromotedActionsToRender < promotedActions.length ? [...promotedActions].slice(numberOfPromotedActionsToRender) : [];
    const activatorLabel = !promotedActions || promotedActions && numberOfPromotedActionsToRender === 0 && !measuring ? i18n.translate('Polaris.ResourceList.BulkActions.actionsActivatorLabel') : i18n.translate('Polaris.ResourceList.BulkActions.moreActionsActivatorLabel');
    let combinedActions = [];

    if (actionSections && rolledInPromotedActions.length > 0) {
      combinedActions = [{
        items: rolledInPromotedActions
      }, ...actionSections];
    } else if (actionSections) {
      combinedActions = actionSections;
    } else if (rolledInPromotedActions.length > 0) {
      combinedActions = [{
        items: rolledInPromotedActions
      }];
    }

    const actionsPopover = actionSections || rolledInPromotedActions.length > 0 || measuring ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      className: _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Popover,
      ref: this.setMoreActionsNode
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Popover_Popover_js__WEBPACK_IMPORTED_MODULE_7__.Popover, {
      active: largeScreenPopoverVisible,
      activator: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_components_BulkActionButton_BulkActionButton_js__WEBPACK_IMPORTED_MODULE_8__.BulkActionButton, {
        disclosure: true,
        onAction: this.toggleLargeScreenPopover,
        content: activatorLabel,
        disabled: disabled,
        indicator: this.isNewBadgeInBadgeActions()
      }),
      onClose: this.toggleLargeScreenPopover
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_ActionList_ActionList_js__WEBPACK_IMPORTED_MODULE_9__.ActionList, {
      sections: combinedActions,
      onActionAnyItem: this.toggleLargeScreenPopover
    }))) : null;
    const checkableButtonProps = {
      accessibilityLabel,
      label,
      selected,
      selectMode,
      onToggleAll,
      measuring,
      disabled
    };
    const smallScreenGroup = smallScreen ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(react_transition_group__WEBPACK_IMPORTED_MODULE_10__["default"], {
      timeout: 0,
      in: selectMode,
      key: "smallGroup",
      nodeRef: this.smallScreenGroupNode
    }, status => {
      const smallScreenGroupClassName = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_3__.classNames)(_BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Group, _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"]["Group-smallScreen"], _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"][`Group-${status}`]);
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
        className: smallScreenGroupClassName,
        ref: this.smallScreenGroupNode
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
        className: _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].ButtonGroupWrapper
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_ButtonGroup_ButtonGroup_js__WEBPACK_IMPORTED_MODULE_11__.ButtonGroup, {
        segmented: true
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(react_transition_group__WEBPACK_IMPORTED_MODULE_12__["default"], {
        nodeRef: this.checkableWrapperNode,
        in: selectMode,
        timeout: _shopify_polaris_tokens__WEBPACK_IMPORTED_MODULE_2__.durationBase,
        classNames: slideClasses,
        appear: !selectMode
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
        className: _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].CheckableContainer,
        ref: this.checkableWrapperNode
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_CheckableButton_CheckableButton_js__WEBPACK_IMPORTED_MODULE_13__.CheckableButton, Object.assign({}, checkableButtonProps, {
        smallScreen: true
      })))), allActionsPopover, cancelButton)), paginatedSelectAllMarkup);
    }) : null;
    const largeGroupContent = promotedActionsMarkup || actionsPopover ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_ButtonGroup_ButtonGroup_js__WEBPACK_IMPORTED_MODULE_11__.ButtonGroup, {
      segmented: true
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_CheckableButton_CheckableButton_js__WEBPACK_IMPORTED_MODULE_13__.CheckableButton, checkableButtonProps), promotedActionsMarkup, actionsPopover) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_CheckableButton_CheckableButton_js__WEBPACK_IMPORTED_MODULE_13__.CheckableButton, checkableButtonProps);
    const largeScreenGroup = smallScreen ? null : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(react_transition_group__WEBPACK_IMPORTED_MODULE_10__["default"], {
      timeout: 0,
      in: selectMode,
      key: "largeGroup",
      nodeRef: this.largeScreenGroupNode
    }, status => {
      const largeScreenGroupClassName = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_3__.classNames)(_BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Group, _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"]["Group-largeScreen"], !measuring && _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"][`Group-${status}`], measuring && _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"]["Group-measuring"]);
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
        className: largeScreenGroupClassName,
        ref: this.largeScreenGroupNode
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_EventListener_EventListener_js__WEBPACK_IMPORTED_MODULE_14__.EventListener, {
        event: "resize",
        handler: this.handleResize
      }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
        className: _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].ButtonGroupWrapper,
        ref: this.setLargeScreenButtonsNode
      }, largeGroupContent), paginatedSelectAllMarkup);
    });
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      ref: this.setContainerNode
    }, smallScreenGroup, largeScreenGroup);
  }

  isNewBadgeInBadgeActions() {
    const actions = this.actionSections();
    if (!actions) return false;

    for (const action of actions) {
      for (const item of action.items) {
        var _item$badge;

        if (((_item$badge = item.badge) == null ? void 0 : _item$badge.status) === 'new') return true;
      }
    }

    return false;
  }

}

function instanceOfBulkActionListSectionArray(actions) {
  const validList = actions.filter(action => {
    return action.items;
  });
  return actions.length === validList.length;
}

function instanceOfBulkActionArray(actions) {
  const validList = actions.filter(action => {
    return !action.items;
  });
  return actions.length === validList.length;
}

function BulkActions(props) {
  const i18n = (0,_utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_15__.useI18n)();
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(BulkActionsInner, Object.assign({}, props, {
    i18n: i18n
  }));
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/BulkActions/BulkActions.scss.js":
/*!*******************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/BulkActions/BulkActions.scss.js ***!
  \*******************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
var styles = {
  "Group": "Polaris-BulkActions__Group",
  "Group-measuring": "Polaris-BulkActions__Group--measuring",
  "Group-entering": "Polaris-BulkActions__Group--entering",
  "Group-exiting": "Polaris-BulkActions__Group--exiting",
  "Group-entered": "Polaris-BulkActions__Group--entered",
  "Group-exited": "Polaris-BulkActions__Group--exited",
  "Group-smallScreen": "Polaris-BulkActions__Group--smallScreen",
  "Group-largeScreen": "Polaris-BulkActions__Group--largeScreen",
  "ButtonGroupWrapper": "Polaris-BulkActions__ButtonGroupWrapper",
  "BulkActionButton": "Polaris-BulkActions__BulkActionButton",
  "CheckableContainer": "Polaris-BulkActions__CheckableContainer",
  "disabled": "Polaris-BulkActions--disabled",
  "PaginatedSelectAll": "Polaris-BulkActions__PaginatedSelectAll",
  "Slide": "Polaris-BulkActions__Slide",
  "Slide-appear": "Polaris-BulkActions__Slide--appear",
  "Slide-enter": "Polaris-BulkActions__Slide--enter",
  "Slide-exit": "Polaris-BulkActions__Slide--exit",
  "Slide-appearing": "Polaris-BulkActions__Slide--appearing",
  "Slide-entering": "Polaris-BulkActions__Slide--entering"
};

/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (styles);


/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/BulkActions/components/BulkActionButton/BulkActionButton.js":
/*!***********************************************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/BulkActions/components/BulkActionButton/BulkActionButton.js ***!
  \***********************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "BulkActionButton": () => (/* binding */ BulkActionButton)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _Button_Button_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../../Button/Button.js */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _Indicator_Indicator_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../../Indicator/Indicator.js */ "./node_modules/@shopify/polaris/dist/esm/components/Indicator/Indicator.js");
/* harmony import */ var _utilities_use_component_did_mount_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../../utilities/use-component-did-mount.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/use-component-did-mount.js");
/* harmony import */ var _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../BulkActions.scss.js */ "./node_modules/@shopify/polaris/dist/esm/components/BulkActions/BulkActions.scss.js");






var _ref = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Indicator_Indicator_js__WEBPACK_IMPORTED_MODULE_1__.Indicator, null);

function BulkActionButton({
  handleMeasurement,
  url,
  external,
  onAction,
  content,
  disclosure,
  accessibilityLabel,
  disabled,
  indicator
}) {
  const bulkActionButton = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  (0,_utilities_use_component_did_mount_js__WEBPACK_IMPORTED_MODULE_2__.useComponentDidMount)(() => {
    if (handleMeasurement && bulkActionButton.current) {
      const width = bulkActionButton.current.getBoundingClientRect().width;
      handleMeasurement(width);
    }
  });
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"].BulkActionButton,
    ref: bulkActionButton
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Button_Button_js__WEBPACK_IMPORTED_MODULE_4__.Button, {
    external: external,
    url: url,
    "aria-label": accessibilityLabel,
    onClick: onAction,
    disabled: disabled,
    disclosure: disclosure
  }, content), indicator && _ref);
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/CheckableButton/CheckableButton.js":
/*!**********************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/CheckableButton/CheckableButton.js ***!
  \**********************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "CheckableButton": () => (/* binding */ CheckableButton)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _utilities_css_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../utilities/css.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/css.js");
/* harmony import */ var _Checkbox_Checkbox_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../Checkbox/Checkbox.js */ "./node_modules/@shopify/polaris/dist/esm/components/Checkbox/Checkbox.js");
/* harmony import */ var _utilities_resource_list_context_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../utilities/resource-list/context.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/resource-list/context.js");
/* harmony import */ var _CheckableButton_scss_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./CheckableButton.scss.js */ "./node_modules/@shopify/polaris/dist/esm/components/CheckableButton/CheckableButton.scss.js");






function CheckableButton({
  accessibilityLabel,
  label = '',
  onToggleAll,
  selected,
  selectMode,
  plain,
  measuring,
  disabled,
  smallScreen
}) {
  const checkBoxRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  const {
    registerCheckableButtons
  } = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_utilities_resource_list_context_js__WEBPACK_IMPORTED_MODULE_1__.ResourceListContext);
  let currentKey = 'bulkLg';

  if (plain) {
    currentKey = 'plain';
  } else if (smallScreen) {
    currentKey = 'bulkSm';
  }

  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (checkBoxRef.current && registerCheckableButtons) {
      registerCheckableButtons(currentKey, checkBoxRef.current);
    }
  }, [currentKey, registerCheckableButtons]);
  const className = plain ? (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_2__.classNames)(_CheckableButton_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"].CheckableButton, _CheckableButton_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"]["CheckableButton-plain"]) : (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_2__.classNames)(_CheckableButton_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"].CheckableButton, selectMode && _CheckableButton_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"]["CheckableButton-selectMode"], selected && _CheckableButton_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"]["CheckableButton-selected"], measuring && _CheckableButton_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"]["CheckableButton-measuring"]);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: className,
    onClick: onToggleAll
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _CheckableButton_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"].Checkbox
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Checkbox_Checkbox_js__WEBPACK_IMPORTED_MODULE_4__.Checkbox, {
    label: accessibilityLabel,
    labelHidden: true,
    checked: selected,
    disabled: disabled,
    onChange: onToggleAll,
    ref: checkBoxRef
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("span", {
    className: _CheckableButton_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"].Label
  }, label));
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/CheckableButton/CheckableButton.scss.js":
/*!***************************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/CheckableButton/CheckableButton.scss.js ***!
  \***************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
var styles = {
  "CheckableButton": "Polaris-CheckableButton",
  "CheckableButton-measuring": "Polaris-CheckableButton__CheckableButton--measuring",
  "CheckableButton-plain": "Polaris-CheckableButton__CheckableButton--plain",
  "CheckableButton-selectMode": "Polaris-CheckableButton__CheckableButton--selectMode",
  "CheckableButton-selected": "Polaris-CheckableButton__CheckableButton--selected",
  "Checkbox": "Polaris-CheckableButton__Checkbox",
  "Label": "Polaris-CheckableButton__Label"
};

/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (styles);


/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/EmptySearchResult/EmptySearchResult.js":
/*!**************************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/EmptySearchResult/EmptySearchResult.js ***!
  \**************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "EmptySearchResult": () => (/* binding */ EmptySearchResult)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../utilities/i18n/hooks.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/i18n/hooks.js");
/* harmony import */ var _Image_Image_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../Image/Image.js */ "./node_modules/@shopify/polaris/dist/esm/components/Image/Image.js");
/* harmony import */ var _TextStyle_TextStyle_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../TextStyle/TextStyle.js */ "./node_modules/@shopify/polaris/dist/esm/components/TextStyle/TextStyle.js");
/* harmony import */ var _Stack_Stack_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../Stack/Stack.js */ "./node_modules/@shopify/polaris/dist/esm/components/Stack/Stack.js");
/* harmony import */ var _DisplayText_DisplayText_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../DisplayText/DisplayText.js */ "./node_modules/@shopify/polaris/dist/esm/components/DisplayText/DisplayText.js");
/* harmony import */ var _illustrations_empty_search_svg_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./illustrations/empty-search.svg.js */ "./node_modules/@shopify/polaris/dist/esm/components/EmptySearchResult/illustrations/empty-search.svg.js");








function EmptySearchResult({
  title,
  description,
  withIllustration
}) {
  const i18n = (0,_utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_1__.useI18n)();
  const altText = i18n.translate('Polaris.EmptySearchResult.altText');
  const descriptionMarkup = description ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("p", null, description) : null;
  const illustrationMarkup = withIllustration ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Image_Image_js__WEBPACK_IMPORTED_MODULE_2__.Image, {
    alt: altText,
    source: _illustrations_empty_search_svg_js__WEBPACK_IMPORTED_MODULE_3__["default"],
    draggable: false
  }) : null;
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Stack_Stack_js__WEBPACK_IMPORTED_MODULE_4__.Stack, {
    alignment: "center",
    vertical: true
  }, illustrationMarkup, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_DisplayText_DisplayText_js__WEBPACK_IMPORTED_MODULE_5__.DisplayText, {
    size: "small"
  }, title), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_TextStyle_TextStyle_js__WEBPACK_IMPORTED_MODULE_6__.TextStyle, {
    variation: "subdued"
  }, descriptionMarkup));
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/EmptySearchResult/illustrations/empty-search.svg.js":
/*!***************************************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/EmptySearchResult/illustrations/empty-search.svg.js ***!
  \***************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
const img = "data:image/svg+xml,%3csvg width='60' height='60' fill='none' xmlns='http://www.w3.org/2000/svg'%3e%3cpath fill-rule='evenodd' clip-rule='evenodd' d='M41.87 24a17.87 17.87 0 11-35.74 0 17.87 17.87 0 0135.74 0zm-3.15 18.96a24 24 0 114.24-4.24L59.04 54.8a3 3 0 11-4.24 4.24L38.72 42.96z' fill='%238C9196'/%3e%3c/svg%3e";

/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (img);


/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/RadioButton/RadioButton.js":
/*!**************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/RadioButton/RadioButton.js ***!
  \**************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "RadioButton": () => (/* binding */ RadioButton)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _utilities_unique_id_hooks_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../utilities/unique-id/hooks.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/unique-id/hooks.js");
/* harmony import */ var _utilities_css_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../utilities/css.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/css.js");
/* harmony import */ var _utilities_use_toggle_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../utilities/use-toggle.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/use-toggle.js");
/* harmony import */ var _Choice_Choice_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../Choice/Choice.js */ "./node_modules/@shopify/polaris/dist/esm/components/Choice/Choice.js");
/* harmony import */ var _RadioButton_scss_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./RadioButton.scss.js */ "./node_modules/@shopify/polaris/dist/esm/components/RadioButton/RadioButton.scss.js");







function RadioButton({
  ariaDescribedBy: ariaDescribedByProp,
  label,
  labelHidden,
  helpText,
  checked,
  disabled,
  onChange,
  onFocus,
  onBlur,
  id: idProp,
  name: nameProp,
  value
}) {
  const id = (0,_utilities_unique_id_hooks_js__WEBPACK_IMPORTED_MODULE_1__.useUniqueId)('RadioButton', idProp);
  const name = nameProp || id;
  const inputNode = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  const [keyFocused, setKeyFocused] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
  const {
    value: mouseOver,
    setTrue: handleMouseOver,
    setFalse: handleMouseOut
  } = (0,_utilities_use_toggle_js__WEBPACK_IMPORTED_MODULE_2__.useToggle)(false);

  const handleKeyUp = () => {
    !keyFocused && setKeyFocused(true);
  };

  const handleBlur = () => {
    onBlur && onBlur();
    setKeyFocused(false);
  };

  function handleChange({
    currentTarget
  }) {
    onChange && onChange(currentTarget.checked, id);
  }

  const describedBy = [];

  if (helpText) {
    describedBy.push((0,_Choice_Choice_js__WEBPACK_IMPORTED_MODULE_3__.helpTextID)(id));
  }

  if (ariaDescribedByProp) {
    describedBy.push(ariaDescribedByProp);
  }

  const ariaDescribedBy = describedBy.length ? describedBy.join(' ') : undefined;
  const inputClassName = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_4__.classNames)(_RadioButton_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].Input, keyFocused && _RadioButton_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].keyFocused);
  const backdropClassName = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_4__.classNames)(_RadioButton_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].Backdrop, mouseOver && _RadioButton_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].hover);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Choice_Choice_js__WEBPACK_IMPORTED_MODULE_3__.Choice, {
    label: label,
    labelHidden: labelHidden,
    disabled: disabled,
    id: id,
    helpText: helpText,
    onMouseOver: handleMouseOver,
    onMouseOut: handleMouseOut
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("span", {
    className: _RadioButton_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].RadioButton
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("input", {
    id: id,
    name: name,
    value: value,
    type: "radio",
    checked: checked,
    disabled: disabled,
    className: inputClassName,
    onChange: handleChange,
    onFocus: onFocus,
    onKeyUp: handleKeyUp,
    onBlur: handleBlur,
    "aria-describedby": ariaDescribedBy,
    ref: inputNode
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("span", {
    className: backdropClassName
  })));
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/RadioButton/RadioButton.scss.js":
/*!*******************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/RadioButton/RadioButton.scss.js ***!
  \*******************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
var styles = {
  "RadioButton": "Polaris-RadioButton",
  "Input": "Polaris-RadioButton__Input",
  "keyFocused": "Polaris-RadioButton--keyFocused",
  "Backdrop": "Polaris-RadioButton__Backdrop",
  "hover": "Polaris-RadioButton--hover"
};

/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (styles);


/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/ResourceItem/ResourceItem.js":
/*!****************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/ResourceItem/ResourceItem.js ***!
  \****************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "ResourceItem": () => (/* binding */ ResourceItem)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _virtual_rollupPluginBabelHelpers_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../_virtual/_rollupPluginBabelHelpers.js */ "./node_modules/@shopify/polaris/dist/esm/_virtual/_rollupPluginBabelHelpers.js");
/* harmony import */ var _utilities_unique_id_unique_id_factory_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../utilities/unique-id/unique-id-factory.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/unique-id/unique-id-factory.js");
/* harmony import */ var _utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(/*! ../../utilities/i18n/hooks.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/i18n/hooks.js");
/* harmony import */ var _utilities_css_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../utilities/css.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/css.js");
/* harmony import */ var _shopify_polaris_icons__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris-icons */ "./node_modules/@shopify/polaris-icons/dist/icons/HorizontalDotsMinor.svg.mjs");
/* harmony import */ var _Popover_Popover_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ../Popover/Popover.js */ "./node_modules/@shopify/polaris/dist/esm/components/Popover/Popover.js");
/* harmony import */ var _UnstyledLink_UnstyledLink_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! ../UnstyledLink/UnstyledLink.js */ "./node_modules/@shopify/polaris/dist/esm/components/UnstyledLink/UnstyledLink.js");
/* harmony import */ var _ActionList_ActionList_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! ../ActionList/ActionList.js */ "./node_modules/@shopify/polaris/dist/esm/components/ActionList/ActionList.js");
/* harmony import */ var _Button_Button_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ../Button/Button.js */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _Button_utils_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../Button/utils.js */ "./node_modules/@shopify/polaris/dist/esm/components/Button/utils.js");
/* harmony import */ var _ButtonGroup_ButtonGroup_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../ButtonGroup/ButtonGroup.js */ "./node_modules/@shopify/polaris/dist/esm/components/ButtonGroup/ButtonGroup.js");
/* harmony import */ var lodash_isEqual__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! lodash/isEqual */ "./node_modules/lodash/isEqual.js");
/* harmony import */ var lodash_isEqual__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(lodash_isEqual__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _Checkbox_Checkbox_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../Checkbox/Checkbox.js */ "./node_modules/@shopify/polaris/dist/esm/components/Checkbox/Checkbox.js");
/* harmony import */ var _utilities_resource_list_context_js__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! ../../utilities/resource-list/context.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/resource-list/context.js");
/* harmony import */ var _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! ../../utilities/resource-list/types.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/resource-list/types.js");
/* harmony import */ var _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./ResourceItem.scss.js */ "./node_modules/@shopify/polaris/dist/esm/components/ResourceItem/ResourceItem.scss.js");


















const getUniqueCheckboxID = (0,_utilities_unique_id_unique_id_factory_js__WEBPACK_IMPORTED_MODULE_2__.globalIdGeneratorFactory)('ResourceListItemCheckbox');
const getUniqueOverlayID = (0,_utilities_unique_id_unique_id_factory_js__WEBPACK_IMPORTED_MODULE_2__.globalIdGeneratorFactory)('ResourceListItemOverlay');

class BaseResourceItem extends react__WEBPACK_IMPORTED_MODULE_0__.Component {
  constructor(...args) {
    super(...args);
    this.state = {
      actionsMenuVisible: false,
      focused: false,
      focusedInner: false,
      selected: isSelected(this.props.id, this.props.context.selectedItems)
    };
    this.node = null;
    this.checkboxId = getUniqueCheckboxID();
    this.overlayId = getUniqueOverlayID();
    this.buttonOverlay = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createRef)();

    this.setNode = node => {
      this.node = node;
    };

    this.handleFocus = event => {
      if (event.target === this.buttonOverlay.current || this.node && event.target === this.node.querySelector(`#${this.overlayId}`)) {
        this.setState({
          focused: true,
          focusedInner: false
        });
      } else if (this.node && this.node.contains(event.target)) {
        this.setState({
          focused: true,
          focusedInner: true
        });
      }
    };

    this.handleBlur = ({
      relatedTarget
    }) => {
      if (this.node && relatedTarget instanceof Element && this.node.contains(relatedTarget)) {
        return;
      }

      this.setState({
        focused: false,
        focusedInner: false
      });
    };

    this.handleMouseOut = () => {
      this.state.focused && this.setState({
        focused: false,
        focusedInner: false
      });
    };

    this.handleLargerSelectionArea = event => {
      stopPropagation(event);
      this.handleSelection(!this.state.selected, event.nativeEvent.shiftKey);
    };

    this.handleSelection = (value, shiftKey) => {
      const {
        id,
        sortOrder,
        context: {
          onSelectionChange
        }
      } = this.props;

      if (id == null || onSelectionChange == null) {
        return;
      }

      this.setState({
        focused: value,
        focusedInner: value
      });
      onSelectionChange(value, id, sortOrder, shiftKey);
    };

    this.handleClick = event => {
      stopPropagation(event);
      const {
        id,
        onClick,
        url,
        context: {
          selectMode
        }
      } = this.props;
      const {
        ctrlKey,
        metaKey
      } = event.nativeEvent;
      const anchor = this.node && this.node.querySelector('a');

      if (selectMode) {
        this.handleLargerSelectionArea(event);
        return;
      }

      if (anchor === event.target) {
        return;
      }

      if (onClick) {
        onClick(id);
      }

      if (url && (ctrlKey || metaKey)) {
        window.open(url, '_blank');
        return;
      }

      if (url && anchor) {
        anchor.click();
      }
    };

    this.handleKeyUp = event => {
      const {
        onClick = noop,
        context: {
          selectMode
        }
      } = this.props;
      const {
        key
      } = event;

      if (key === 'Enter' && this.props.url && !selectMode) {
        onClick();
      }
    };

    this.handleActionsClick = () => {
      this.setState(({
        actionsMenuVisible
      }) => ({
        actionsMenuVisible: !actionsMenuVisible
      }));
    };

    this.handleCloseRequest = () => {
      this.setState({
        actionsMenuVisible: false
      });
    };
  }

  static getDerivedStateFromProps(nextProps, prevState) {
    const selected = isSelected(nextProps.id, nextProps.context.selectedItems);

    if (prevState.selected === selected) {
      return null;
    }

    return {
      selected
    };
  }

  shouldComponentUpdate(nextProps, nextState) {
    const restNextContext = (0,_virtual_rollupPluginBabelHelpers_js__WEBPACK_IMPORTED_MODULE_3__.objectWithoutProperties)(nextProps.context, ["selectedItems"]),
          restNextProps = (0,_virtual_rollupPluginBabelHelpers_js__WEBPACK_IMPORTED_MODULE_3__.objectWithoutProperties)(nextProps, ["children", "context"]);

    const _this$props = this.props,
          restContext = (0,_virtual_rollupPluginBabelHelpers_js__WEBPACK_IMPORTED_MODULE_3__.objectWithoutProperties)(_this$props.context, ["selectedItems"]),
          restProps = (0,_virtual_rollupPluginBabelHelpers_js__WEBPACK_IMPORTED_MODULE_3__.objectWithoutProperties)(_this$props, ["children", "context"]);

    const nextSelectMode = nextProps.context.selectMode;
    return !lodash_isEqual__WEBPACK_IMPORTED_MODULE_1___default()(this.state, nextState) || this.props.context.selectMode !== nextSelectMode || !nextProps.context.selectMode && (!lodash_isEqual__WEBPACK_IMPORTED_MODULE_1___default()(restProps, restNextProps) || !lodash_isEqual__WEBPACK_IMPORTED_MODULE_1___default()(restContext, restNextContext));
  }

  render() {
    const {
      children,
      url,
      external,
      media,
      shortcutActions,
      ariaControls,
      ariaExpanded,
      persistActions = false,
      accessibilityLabel,
      name,
      context: {
        selectable,
        selectMode,
        loading,
        resourceName
      },
      i18n,
      verticalAlignment,
      dataHref
    } = this.props;
    const {
      actionsMenuVisible,
      focused,
      focusedInner,
      selected
    } = this.state;
    let ownedMarkup = null;
    let handleMarkup = null;
    const mediaMarkup = media ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      className: _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Media
    }, media) : null;

    if (selectable) {
      const checkboxAccessibilityLabel = name || accessibilityLabel || i18n.translate('Polaris.Common.checkbox');
      handleMarkup = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
        className: _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Handle,
        onClick: this.handleLargerSelectionArea
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
        onClick: stopPropagation,
        className: _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].CheckboxWrapper
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
        onChange: this.handleLargerSelectionArea
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Checkbox_Checkbox_js__WEBPACK_IMPORTED_MODULE_5__.Checkbox, {
        id: this.checkboxId,
        label: checkboxAccessibilityLabel,
        labelHidden: true,
        checked: selected,
        disabled: loading
      }))));
    }

    if (media || selectable) {
      ownedMarkup = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
        className: (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_6__.classNames)(_ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Owned, !mediaMarkup && _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].OwnedNoMedia)
      }, handleMarkup, mediaMarkup);
    }

    const className = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_6__.classNames)(_ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].ResourceItem, focused && _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].focused, selectable && _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].selectable, selected && _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].selected, selectMode && _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].selectMode, persistActions && _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].persistActions, focusedInner && _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].focusedInner);
    const listItemClassName = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_6__.classNames)(_ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].ListItem, focused && !focusedInner && _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].focused);
    let actionsMarkup = null;
    let disclosureMarkup = null;

    if (shortcutActions && !loading) {
      if (persistActions) {
        actionsMarkup = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
          className: _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Actions,
          onClick: stopPropagation
        }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_ButtonGroup_ButtonGroup_js__WEBPACK_IMPORTED_MODULE_7__.ButtonGroup, null, (0,_Button_utils_js__WEBPACK_IMPORTED_MODULE_8__.buttonsFrom)(shortcutActions, {
          plain: true
        })));
        const disclosureAccessibilityLabel = name ? i18n.translate('Polaris.ResourceList.Item.actionsDropdownLabel', {
          accessibilityLabel: name
        }) : i18n.translate('Polaris.ResourceList.Item.actionsDropdown');
        disclosureMarkup = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
          className: _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Disclosure,
          onClick: stopPropagation
        }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Popover_Popover_js__WEBPACK_IMPORTED_MODULE_9__.Popover, {
          activator: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Button_Button_js__WEBPACK_IMPORTED_MODULE_10__.Button, {
            accessibilityLabel: disclosureAccessibilityLabel,
            onClick: this.handleActionsClick,
            plain: true,
            icon: _shopify_polaris_icons__WEBPACK_IMPORTED_MODULE_11__.S
          }),
          onClose: this.handleCloseRequest,
          active: actionsMenuVisible
        }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_ActionList_ActionList_js__WEBPACK_IMPORTED_MODULE_12__.ActionList, {
          items: shortcutActions
        })));
      } else {
        actionsMarkup = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
          className: _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Actions,
          onClick: stopPropagation
        }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_ButtonGroup_ButtonGroup_js__WEBPACK_IMPORTED_MODULE_7__.ButtonGroup, {
          segmented: true
        }, (0,_Button_utils_js__WEBPACK_IMPORTED_MODULE_8__.buttonsFrom)(shortcutActions, {
          size: 'slim'
        })));
      }
    }

    const content = children ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      className: _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Content
    }, children) : null;
    const containerClassName = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_6__.classNames)(_ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Container, verticalAlignment && _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"][(0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_6__.variationName)('alignment', verticalAlignment)]);
    const containerMarkup = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      className: containerClassName,
      id: this.props.id
    }, ownedMarkup, content, actionsMarkup, disclosureMarkup);
    const tabIndex = loading ? -1 : 0;
    const ariaLabel = accessibilityLabel || i18n.translate('Polaris.ResourceList.Item.viewItem', {
      itemName: name || resourceName && resourceName.singular || ''
    });
    const accessibleMarkup = url ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_UnstyledLink_UnstyledLink_js__WEBPACK_IMPORTED_MODULE_13__.UnstyledLink, {
      "aria-describedby": this.props.id,
      "aria-label": ariaLabel,
      className: _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Link,
      url: url,
      external: external,
      tabIndex: tabIndex,
      id: this.overlayId
    }) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("button", {
      className: _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Button,
      "aria-label": ariaLabel,
      "aria-controls": ariaControls,
      "aria-expanded": ariaExpanded,
      onClick: this.handleClick,
      tabIndex: tabIndex,
      ref: this.buttonOverlay
    });
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("li", {
      className: listItemClassName,
      "data-href": dataHref
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      className: _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].ItemWrapper
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      ref: this.setNode,
      className: className,
      onClick: this.handleClick,
      onFocus: this.handleFocus,
      onBlur: this.handleBlur,
      onKeyUp: this.handleKeyUp,
      onMouseOut: this.handleMouseOut,
      "data-href": url
    }, accessibleMarkup, containerMarkup)));
  }

}

function noop() {}

function stopPropagation(event) {
  event.stopPropagation();
}

function isSelected(id, selectedItems) {
  return Boolean(selectedItems && (Array.isArray(selectedItems) && selectedItems.includes(id) || selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_14__.SELECT_ALL_ITEMS));
}

function ResourceItem(props) {
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(BaseResourceItem, Object.assign({}, props, {
    context: (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_utilities_resource_list_context_js__WEBPACK_IMPORTED_MODULE_15__.ResourceListContext),
    i18n: (0,_utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_16__.useI18n)()
  }));
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/ResourceItem/ResourceItem.scss.js":
/*!*********************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/ResourceItem/ResourceItem.scss.js ***!
  \*********************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
var styles = {
  "CheckboxWrapper": "Polaris-ResourceItem__CheckboxWrapper",
  "ResourceItem": "Polaris-ResourceItem",
  "persistActions": "Polaris-ResourceItem--persistActions",
  "Actions": "Polaris-ResourceItem__Actions",
  "ItemWrapper": "Polaris-ResourceItem__ItemWrapper",
  "focusedInner": "Polaris-ResourceItem--focusedInner",
  "focused": "Polaris-ResourceItem--focused",
  "selected": "Polaris-ResourceItem--selected",
  "Link": "Polaris-ResourceItem__Link",
  "Button": "Polaris-ResourceItem__Button",
  "Container": "Polaris-ResourceItem__Container",
  "alignmentLeading": "Polaris-ResourceItem--alignmentLeading",
  "alignmentTrailing": "Polaris-ResourceItem--alignmentTrailing",
  "alignmentCenter": "Polaris-ResourceItem--alignmentCenter",
  "alignmentFill": "Polaris-ResourceItem--alignmentFill",
  "alignmentBaseline": "Polaris-ResourceItem--alignmentBaseline",
  "Owned": "Polaris-ResourceItem__Owned",
  "OwnedNoMedia": "Polaris-ResourceItem__OwnedNoMedia",
  "Handle": "Polaris-ResourceItem__Handle",
  "selectMode": "Polaris-ResourceItem--selectMode",
  "selectable": "Polaris-ResourceItem--selectable",
  "Media": "Polaris-ResourceItem__Media",
  "Content": "Polaris-ResourceItem__Content",
  "Disclosure": "Polaris-ResourceItem__Disclosure",
  "ListItem": "Polaris-ResourceItem__ListItem"
};

/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (styles);


/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/ResourceList/ResourceList.js":
/*!****************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/ResourceList/ResourceList.js ***!
  \****************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "ResourceList": () => (/* binding */ ResourceList)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var lodash_debounce__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! lodash/debounce */ "./node_modules/lodash/debounce.js");
/* harmony import */ var lodash_debounce__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(lodash_debounce__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _EventListener_EventListener_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! ../EventListener/EventListener.js */ "./node_modules/@shopify/polaris/dist/esm/components/EventListener/EventListener.js");
/* harmony import */ var _utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../utilities/i18n/hooks.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/i18n/hooks.js");
/* harmony import */ var _utilities_css_js__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! ../../utilities/css.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/css.js");
/* harmony import */ var _shopify_polaris_icons__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris-icons */ "./node_modules/@shopify/polaris-icons/dist/icons/EnableSelectionMinor.svg.mjs");
/* harmony import */ var _Spinner_Spinner_js__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(/*! ../Spinner/Spinner.js */ "./node_modules/@shopify/polaris/dist/esm/components/Spinner/Spinner.js");
/* harmony import */ var _utilities_components_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../utilities/components.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/components.js");
/* harmony import */ var _Button_Button_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ../Button/Button.js */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _utilities_resource_list_context_js__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(/*! ../../utilities/resource-list/context.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/resource-list/context.js");
/* harmony import */ var _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../utilities/resource-list/types.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/resource-list/types.js");
/* harmony import */ var _CheckableButton_CheckableButton_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! ../CheckableButton/CheckableButton.js */ "./node_modules/@shopify/polaris/dist/esm/components/CheckableButton/CheckableButton.js");
/* harmony import */ var _BulkActions_BulkActions_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../BulkActions/BulkActions.js */ "./node_modules/@shopify/polaris/dist/esm/components/BulkActions/BulkActions.js");
/* harmony import */ var _EmptySearchResult_EmptySearchResult_js__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(/*! ../EmptySearchResult/EmptySearchResult.js */ "./node_modules/@shopify/polaris/dist/esm/components/EmptySearchResult/EmptySearchResult.js");
/* harmony import */ var _Sticky_Sticky_js__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! ../Sticky/Sticky.js */ "./node_modules/@shopify/polaris/dist/esm/components/Sticky/Sticky.js");
/* harmony import */ var _ResourceItem_ResourceItem_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../ResourceItem/ResourceItem.js */ "./node_modules/@shopify/polaris/dist/esm/components/ResourceItem/ResourceItem.js");
/* harmony import */ var _Select_Select_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ../Select/Select.js */ "./node_modules/@shopify/polaris/dist/esm/components/Select/Select.js");
/* harmony import */ var _utilities_use_lazy_ref_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../utilities/use-lazy-ref.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/use-lazy-ref.js");
/* harmony import */ var _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./ResourceList.scss.js */ "./node_modules/@shopify/polaris/dist/esm/components/ResourceList/ResourceList.scss.js");




















const SMALL_SCREEN_WIDTH = 458;
const SMALL_SPINNER_HEIGHT = 28;
const LARGE_SPINNER_HEIGHT = 45;

function getAllItemsOnPage(items, idForItem) {
  return items.map((item, index) => {
    return idForItem(item, index);
  });
}

const isSmallScreen = () => {
  return typeof window === 'undefined' ? false : window.innerWidth < SMALL_SCREEN_WIDTH;
};

function defaultIdForItem(item, index) {
  return Object.prototype.hasOwnProperty.call(item, 'id') ? item.id : index.toString();
}

const ResourceList = function ResourceList({
  items,
  filterControl,
  emptyState,
  emptySearchState,
  resourceName: resourceNameProp,
  promotedBulkActions,
  bulkActions,
  selectedItems = [],
  isFiltered,
  selectable,
  hasMoreItems,
  loading,
  showHeader,
  totalItemsCount,
  sortValue,
  sortOptions,
  alternateTool,
  onSortChange,
  onSelectionChange,
  renderItem,
  idForItem = defaultIdForItem,
  resolveItemId
}) {
  const i18n = (0,_utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_2__.useI18n)();
  const [selectMode, setSelectMode] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(Boolean(selectedItems && selectedItems.length > 0));
  const [loadingPosition, setLoadingPositionState] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(0);
  const [lastSelected, setLastSelected] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)();
  const [smallScreen, setSmallScreen] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(isSmallScreen());
  const forceUpdate = (0,react__WEBPACK_IMPORTED_MODULE_0__.useReducer)((x = 0) => x + 1, 0)[1];
  const [checkableButtons, setCheckableButtons] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(new Map());
  const defaultResourceName = (0,_utilities_use_lazy_ref_js__WEBPACK_IMPORTED_MODULE_3__.useLazyRef)(() => ({
    singular: i18n.translate('Polaris.ResourceList.defaultItemSingular'),
    plural: i18n.translate('Polaris.ResourceList.defaultItemPlural')
  }));
  const listRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);

  const handleSelectMode = selectMode => {
    setSelectMode(selectMode);

    if (!selectMode && onSelectionChange) {
      onSelectionChange([]);
    }
  };

  const handleResize = lodash_debounce__WEBPACK_IMPORTED_MODULE_1___default()(() => {
    const newSmallScreen = isSmallScreen();

    if (selectedItems && selectedItems.length === 0 && selectMode && !newSmallScreen) {
      handleSelectMode(false);
    }

    if (smallScreen !== newSmallScreen) {
      setSmallScreen(newSmallScreen);
    }
  }, 50, {
    leading: true,
    trailing: true,
    maxWait: 50
  });
  const isSelectable = Boolean(promotedBulkActions && promotedBulkActions.length > 0 || bulkActions && bulkActions.length > 0 || selectable);

  const bulkSelectState = () => {
    let selectState = 'indeterminate';

    if (!selectedItems || Array.isArray(selectedItems) && selectedItems.length === 0) {
      selectState = false;
    } else if (selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_4__.SELECT_ALL_ITEMS || Array.isArray(selectedItems) && selectedItems.length === items.length) {
      selectState = true;
    }

    return selectState;
  };

  const resourceName = resourceNameProp ? resourceNameProp : defaultResourceName.current;

  const headerTitle = () => {
    const itemsCount = items.length;
    const resource = !loading && (!totalItemsCount && itemsCount === 1 || totalItemsCount === 1) ? resourceName.singular : resourceName.plural;

    if (loading) {
      return i18n.translate('Polaris.ResourceList.loading', {
        resource
      });
    } else if (totalItemsCount) {
      return i18n.translate('Polaris.ResourceList.showingTotalCount', {
        itemsCount,
        totalItemsCount,
        resource
      });
    } else {
      return i18n.translate('Polaris.ResourceList.showing', {
        itemsCount,
        resource
      });
    }
  };

  const bulkActionsLabel = () => {
    const selectedItemsCount = selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_4__.SELECT_ALL_ITEMS ? `${items.length}+` : selectedItems.length;
    return i18n.translate('Polaris.ResourceList.selected', {
      selectedItemsCount
    });
  };

  const bulkActionsAccessibilityLabel = () => {
    const selectedItemsCount = selectedItems.length;
    const totalItemsCount = items.length;
    const allSelected = selectedItemsCount === totalItemsCount;

    if (totalItemsCount === 1 && allSelected) {
      return i18n.translate('Polaris.ResourceList.a11yCheckboxDeselectAllSingle', {
        resourceNameSingular: resourceName.singular
      });
    } else if (totalItemsCount === 1) {
      return i18n.translate('Polaris.ResourceList.a11yCheckboxSelectAllSingle', {
        resourceNameSingular: resourceName.singular
      });
    } else if (allSelected) {
      return i18n.translate('Polaris.ResourceList.a11yCheckboxDeselectAllMultiple', {
        itemsLength: items.length,
        resourceNamePlural: resourceName.plural
      });
    } else {
      return i18n.translate('Polaris.ResourceList.a11yCheckboxSelectAllMultiple', {
        itemsLength: items.length,
        resourceNamePlural: resourceName.plural
      });
    }
  };

  const paginatedSelectAllText = () => {
    if (!isSelectable || !hasMoreItems) {
      return;
    }

    if (selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_4__.SELECT_ALL_ITEMS) {
      return i18n.translate(isFiltered ? 'Polaris.ResourceList.allFilteredItemsSelected' : 'Polaris.ResourceList.allItemsSelected', {
        itemsLength: items.length,
        resourceNamePlural: resourceName.plural
      });
    }
  };

  const paginatedSelectAllAction = () => {
    if (!isSelectable || !hasMoreItems) {
      return;
    }

    const actionText = selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_4__.SELECT_ALL_ITEMS ? i18n.translate('Polaris.Common.undo') : i18n.translate(isFiltered ? 'Polaris.ResourceList.selectAllFilteredItems' : 'Polaris.ResourceList.selectAllItems', {
      itemsLength: items.length,
      resourceNamePlural: resourceName.plural
    });
    return {
      content: actionText,
      onAction: handleSelectAllItemsInStore
    };
  };

  const emptySearchResultText = {
    title: i18n.translate('Polaris.ResourceList.emptySearchResultTitle', {
      resourceNamePlural: resourceName.plural
    }),
    description: i18n.translate('Polaris.ResourceList.emptySearchResultDescription')
  };

  const handleSelectAllItemsInStore = () => {
    const newlySelectedItems = selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_4__.SELECT_ALL_ITEMS ? getAllItemsOnPage(items, idForItem) : _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_4__.SELECT_ALL_ITEMS;

    if (onSelectionChange) {
      onSelectionChange(newlySelectedItems);
    }
  };

  const setLoadingPosition = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
    if (listRef.current != null) {
      if (typeof window === 'undefined') {
        return;
      }

      const overlay = listRef.current.getBoundingClientRect();
      const viewportHeight = Math.max(document.documentElement ? document.documentElement.clientHeight : 0, window.innerHeight || 0);
      const overflow = viewportHeight - overlay.height;
      const spinnerHeight = items.length === 1 ? SMALL_SPINNER_HEIGHT : LARGE_SPINNER_HEIGHT;
      const spinnerPosition = overflow > 0 ? (overlay.height - spinnerHeight) / 2 : (viewportHeight - overlay.top - spinnerHeight) / 2;
      setLoadingPositionState(spinnerPosition);
    }
  }, [listRef, items.length]);
  const itemsExist = items.length > 0;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (loading) {
      setLoadingPosition();
    }
  }, [loading, setLoadingPosition]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (selectedItems && selectedItems.length > 0 && !selectMode) {
      setSelectMode(true);
    }

    if ((!selectedItems || selectedItems.length === 0) && !isSmallScreen()) {
      setSelectMode(false);
    }
  }, [selectedItems, selectMode]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    forceUpdate();
  }, [forceUpdate, items]);

  const renderItemWithId = (item, index) => {
    const id = idForItem(item, index);
    const itemContent = renderItem(item, id, index);

    if ( true && !(0,_utilities_components_js__WEBPACK_IMPORTED_MODULE_5__.isElementOfType)(itemContent, _ResourceItem_ResourceItem_js__WEBPACK_IMPORTED_MODULE_6__.ResourceItem)) {
      // eslint-disable-next-line no-console
      console.warn('<ResourceList /> renderItem function should return a <ResourceItem />.');
    }

    return itemContent;
  };

  const handleMultiSelectionChange = (lastSelected, currentSelected, resolveItemId) => {
    const min = Math.min(lastSelected, currentSelected);
    const max = Math.max(lastSelected, currentSelected);
    return items.slice(min, max + 1).map(resolveItemId);
  };

  const handleCheckableButtonRegistration = (key, button) => {
    if (!checkableButtons.get(key)) {
      setCheckableButtons(new Map(checkableButtons).set(key, button));
    }
  };

  const handleSelectionChange = (selected, id, sortOrder, shiftKey) => {
    if (selectedItems == null || onSelectionChange == null) {
      return;
    }

    let newlySelectedItems = selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_4__.SELECT_ALL_ITEMS ? getAllItemsOnPage(items, idForItem) : [...selectedItems];

    if (sortOrder !== undefined) {
      setLastSelected(sortOrder);
    }

    const lastSelectedFromState = lastSelected;
    let selectedIds = [id];

    if (shiftKey && lastSelectedFromState != null && sortOrder !== undefined && resolveItemId) {
      selectedIds = handleMultiSelectionChange(lastSelectedFromState, sortOrder, resolveItemId);
    }

    newlySelectedItems = [...new Set([...newlySelectedItems, ...selectedIds])];

    if (!selected) {
      for (const selectedId of selectedIds) {
        newlySelectedItems.splice(newlySelectedItems.indexOf(selectedId), 1);
      }
    }

    if (newlySelectedItems.length === 0 && !isSmallScreen()) {
      handleSelectMode(false);
    } else if (newlySelectedItems.length > 0) {
      handleSelectMode(true);
    }

    if (onSelectionChange) {
      onSelectionChange(newlySelectedItems);
    }
  };

  const handleToggleAll = () => {
    let newlySelectedItems;

    if (Array.isArray(selectedItems) && selectedItems.length === items.length || selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_4__.SELECT_ALL_ITEMS) {
      newlySelectedItems = [];
    } else {
      newlySelectedItems = items.map((item, index) => {
        return idForItem(item, index);
      });
    }

    if (newlySelectedItems.length === 0 && !isSmallScreen()) {
      handleSelectMode(false);
    } else if (newlySelectedItems.length > 0) {
      handleSelectMode(true);
    }

    let checkbox;

    if (isSmallScreen()) {
      checkbox = checkableButtons.get('bulkSm');
    } else if (newlySelectedItems.length === 0) {
      checkbox = checkableButtons.get('plain');
    } else {
      checkbox = checkableButtons.get('bulkLg');
    }

    if (onSelectionChange) {
      onSelectionChange(newlySelectedItems);
    } // setTimeout ensures execution after the Transition on BulkActions


    setTimeout(() => {
      checkbox && checkbox.focus();
    }, 0);
  };

  const bulkActionsMarkup = isSelectable ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].BulkActionsWrapper
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_BulkActions_BulkActions_js__WEBPACK_IMPORTED_MODULE_8__.BulkActions, {
    label: bulkActionsLabel(),
    accessibilityLabel: bulkActionsAccessibilityLabel(),
    selected: bulkSelectState(),
    onToggleAll: handleToggleAll,
    selectMode: selectMode,
    onSelectModeToggle: handleSelectMode,
    promotedActions: promotedBulkActions,
    paginatedSelectAllAction: paginatedSelectAllAction(),
    paginatedSelectAllText: paginatedSelectAllText(),
    actions: bulkActions,
    disabled: loading,
    smallScreen: smallScreen
  })) : null;
  const filterControlMarkup = filterControl ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].FiltersWrapper
  }, filterControl) : null;
  const sortingSelectMarkup = sortOptions && sortOptions.length > 0 && !alternateTool ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].SortWrapper
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Select_Select_js__WEBPACK_IMPORTED_MODULE_9__.Select, {
    label: i18n.translate('Polaris.ResourceList.sortingLabel'),
    labelInline: !smallScreen,
    labelHidden: smallScreen,
    options: sortOptions,
    onChange: onSortChange,
    value: sortValue,
    disabled: selectMode
  })) : null;
  const alternateToolMarkup = alternateTool && !sortingSelectMarkup ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].AlternateToolWrapper
  }, alternateTool) : null;
  const headerTitleMarkup = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].HeaderTitleWrapper
  }, headerTitle());
  const selectButtonMarkup = isSelectable ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].SelectButtonWrapper
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Button_Button_js__WEBPACK_IMPORTED_MODULE_10__.Button, {
    disabled: selectMode,
    icon: _shopify_polaris_icons__WEBPACK_IMPORTED_MODULE_11__.S,
    onClick: () => handleSelectMode(true)
  }, i18n.translate('Polaris.ResourceList.selectButtonText'))) : null;
  const checkableButtonMarkup = isSelectable ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].CheckableButtonWrapper
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_CheckableButton_CheckableButton_js__WEBPACK_IMPORTED_MODULE_12__.CheckableButton, {
    accessibilityLabel: bulkActionsAccessibilityLabel(),
    label: headerTitle(),
    onToggleAll: handleToggleAll,
    plain: true,
    disabled: loading
  })) : null;
  const needsHeader = isSelectable || sortOptions && sortOptions.length > 0 || alternateTool;
  const headerWrapperOverlay = loading ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"]["HeaderWrapper-overlay"]
  }) : null;
  const showEmptyState = emptyState && !itemsExist && !loading;
  const showEmptySearchState = !showEmptyState && filterControl && !itemsExist && !loading;

  var _ref = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_EventListener_EventListener_js__WEBPACK_IMPORTED_MODULE_13__.EventListener, {
    event: "resize",
    handler: handleResize
  });

  const headerMarkup = !showEmptyState && showHeader !== false && !showEmptySearchState && (showHeader || needsHeader) && listRef.current && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].HeaderOuterWrapper
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Sticky_Sticky_js__WEBPACK_IMPORTED_MODULE_14__.Sticky, {
    boundingElement: listRef.current
  }, isSticky => {
    const headerClassName = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_15__.classNames)(_ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].HeaderWrapper, sortOptions && sortOptions.length > 0 && !alternateTool && _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"]["HeaderWrapper-hasSort"], alternateTool && _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"]["HeaderWrapper-hasAlternateTool"], isSelectable && _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"]["HeaderWrapper-hasSelect"], loading && _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"]["HeaderWrapper-disabled"], isSelectable && selectMode && _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"]["HeaderWrapper-inSelectMode"], isSticky && _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"]["HeaderWrapper-isSticky"]);
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      className: headerClassName
    }, _ref, headerWrapperOverlay, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].HeaderContentWrapper
    }, headerTitleMarkup, checkableButtonMarkup, alternateToolMarkup, sortingSelectMarkup, selectButtonMarkup), bulkActionsMarkup);
  }));
  const emptySearchStateMarkup = showEmptySearchState ? emptySearchState || /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].EmptySearchResultWrapper
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_EmptySearchResult_EmptySearchResult_js__WEBPACK_IMPORTED_MODULE_16__.EmptySearchResult, Object.assign({}, emptySearchResultText, {
    withIllustration: true
  }))) : null;
  const emptyStateMarkup = showEmptyState ? emptyState : null;
  const defaultTopPadding = 8;
  const topPadding = loadingPosition > 0 ? loadingPosition : defaultTopPadding;
  const spinnerStyle = {
    paddingTop: `${topPadding}px`
  };
  const spinnerSize = items.length < 2 ? 'small' : 'large';
  const loadingOverlay = loading ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("li", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].SpinnerContainer,
    style: spinnerStyle
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Spinner_Spinner_js__WEBPACK_IMPORTED_MODULE_17__.Spinner, {
    size: spinnerSize,
    accessibilityLabel: "Items are loading"
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("li", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].LoadingOverlay
  })) : null;
  const className = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_15__.classNames)(_ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].ItemWrapper, loading && _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"]["ItemWrapper-isLoading"]);
  const loadingWithoutItemsMarkup = loading && !itemsExist ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: className,
    tabIndex: -1
  }, loadingOverlay) : null;
  const resourceListClassName = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_15__.classNames)(_ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].ResourceList, loading && _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].disabledPointerEvents, selectMode && _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].disableTextSelection);
  const listMarkup = itemsExist ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("ul", {
    className: resourceListClassName,
    ref: listRef,
    "aria-live": "polite",
    "aria-busy": loading
  }, loadingOverlay, react__WEBPACK_IMPORTED_MODULE_0__.Children.toArray(items.map(renderItemWithId))) : null;
  const context = {
    selectable: isSelectable,
    selectedItems,
    selectMode,
    resourceName,
    loading,
    onSelectionChange: handleSelectionChange,
    registerCheckableButtons: handleCheckableButtonRegistration
  };
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_utilities_resource_list_context_js__WEBPACK_IMPORTED_MODULE_18__.ResourceListContext.Provider, {
    value: context
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].ResourceListWrapper
  }, filterControlMarkup, headerMarkup, listMarkup, emptySearchStateMarkup, emptyStateMarkup, loadingWithoutItemsMarkup));
};
ResourceList.Item = _ResourceItem_ResourceItem_js__WEBPACK_IMPORTED_MODULE_6__.ResourceItem;




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/ResourceList/ResourceList.scss.js":
/*!*********************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/ResourceList/ResourceList.scss.js ***!
  \*********************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
var styles = {
  "FiltersWrapper": "Polaris-ResourceList__FiltersWrapper",
  "ResourceList": "Polaris-ResourceList",
  "HeaderOuterWrapper": "Polaris-ResourceList__HeaderOuterWrapper",
  "HeaderWrapper-disabled": "Polaris-ResourceList__HeaderWrapper--disabled",
  "HeaderWrapper-overlay": "Polaris-ResourceList__HeaderWrapper--overlay",
  "HeaderWrapper": "Polaris-ResourceList__HeaderWrapper",
  "HeaderWrapper-isSticky": "Polaris-ResourceList__HeaderWrapper--isSticky",
  "HeaderContentWrapper": "Polaris-ResourceList__HeaderContentWrapper",
  "HeaderWrapper-inSelectMode": "Polaris-ResourceList__HeaderWrapper--inSelectMode",
  "SortWrapper": "Polaris-ResourceList__SortWrapper",
  "AlternateToolWrapper": "Polaris-ResourceList__AlternateToolWrapper",
  "HeaderWrapper-hasSelect": "Polaris-ResourceList__HeaderWrapper--hasSelect",
  "HeaderWrapper-hasAlternateTool": "Polaris-ResourceList__HeaderWrapper--hasAlternateTool",
  "HeaderWrapper-hasSort": "Polaris-ResourceList__HeaderWrapper--hasSort",
  "HeaderTitleWrapper": "Polaris-ResourceList__HeaderTitleWrapper",
  "BulkActionsWrapper": "Polaris-ResourceList__BulkActionsWrapper",
  "CheckableButtonWrapper": "Polaris-ResourceList__CheckableButtonWrapper",
  "SelectButtonWrapper": "Polaris-ResourceList__SelectButtonWrapper",
  "EmptySearchResultWrapper": "Polaris-ResourceList__EmptySearchResultWrapper",
  "ResourceListWrapper": "Polaris-ResourceList__ResourceListWrapper",
  "ItemWrapper": "Polaris-ResourceList__ItemWrapper",
  "ItemWrapper-isLoading": "Polaris-ResourceList__ItemWrapper--isLoading",
  "SpinnerContainer": "Polaris-ResourceList__SpinnerContainer",
  "LoadingOverlay": "Polaris-ResourceList__LoadingOverlay",
  "DisabledPointerEvents": "Polaris-ResourceList__DisabledPointerEvents",
  "disableTextSelection": "Polaris-ResourceList--disableTextSelection"
};

/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (styles);


/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/Sticky/Sticky.js":
/*!****************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/Sticky/Sticky.js ***!
  \****************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "Sticky": () => (/* binding */ Sticky)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _utilities_sticky_manager_hooks_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../utilities/sticky-manager/hooks.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/sticky-manager/hooks.js");
/* harmony import */ var _utilities_geometry_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../utilities/geometry.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/geometry.js");




class StickyInner extends react__WEBPACK_IMPORTED_MODULE_0__.Component {
  constructor(...args) {
    super(...args);
    this.state = {
      isSticky: false,
      style: {}
    };
    this.placeHolderNode = null;
    this.stickyNode = null;

    this.setPlaceHolderNode = node => {
      this.placeHolderNode = node;
    };

    this.setStickyNode = node => {
      this.stickyNode = node;
    };

    this.handlePositioning = (stick, top = 0, left = 0, width = 0) => {
      const {
        isSticky
      } = this.state;

      if (stick && !isSticky || !stick && isSticky) {
        this.adjustPlaceHolderNode(stick);
        this.setState({
          isSticky: !isSticky
        });
      }

      const style = stick ? {
        position: 'fixed',
        top,
        left,
        width
      } : {};
      this.setState({
        style
      });
    };

    this.adjustPlaceHolderNode = add => {
      if (this.placeHolderNode && this.stickyNode) {
        this.placeHolderNode.style.paddingBottom = add ? `${(0,_utilities_geometry_js__WEBPACK_IMPORTED_MODULE_1__.getRectForNode)(this.stickyNode).height}px` : '0px';
      }
    };
  }

  componentDidMount() {
    const {
      boundingElement,
      offset = false,
      disableWhenStacked = false,
      stickyManager
    } = this.props;
    if (!this.stickyNode || !this.placeHolderNode) return;
    stickyManager.registerStickyItem({
      stickyNode: this.stickyNode,
      placeHolderNode: this.placeHolderNode,
      handlePositioning: this.handlePositioning,
      offset,
      boundingElement,
      disableWhenStacked
    });
  }

  componentWillUnmount() {
    const {
      stickyManager
    } = this.props;
    if (!this.stickyNode) return;
    stickyManager.unregisterStickyItem(this.stickyNode);
  }

  render() {
    const {
      style,
      isSticky
    } = this.state;
    const {
      children
    } = this.props;
    const childrenContent = isFunction(children) ? children(isSticky) : children;
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      ref: this.setPlaceHolderNode
    }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      ref: this.setStickyNode,
      style: style
    }, childrenContent));
  }

} // This should have a typeguard instead of using Function
// eslint-disable-next-line @typescript-eslint/ban-types


function isFunction(arg) {
  return typeof arg === 'function';
}

function Sticky(props) {
  const stickyManager = (0,_utilities_sticky_manager_hooks_js__WEBPACK_IMPORTED_MODULE_2__.useStickyManager)();
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(StickyInner, Object.assign({}, props, {
    stickyManager: stickyManager
  }));
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/Tabs/Tabs.js":
/*!************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/Tabs/Tabs.js ***!
  \************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "Tabs": () => (/* binding */ Tabs)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! ../../utilities/i18n/hooks.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/i18n/hooks.js");
/* harmony import */ var _utilities_css_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../../utilities/css.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/css.js");
/* harmony import */ var _shopify_polaris_icons__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @shopify/polaris-icons */ "./node_modules/@shopify/polaris-icons/dist/icons/CaretDownMinor.svg.mjs");
/* harmony import */ var _shopify_polaris_icons__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @shopify/polaris-icons */ "./node_modules/@shopify/polaris-icons/dist/icons/HorizontalDotsMinor.svg.mjs");
/* harmony import */ var _Icon_Icon_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../Icon/Icon.js */ "./node_modules/@shopify/polaris/dist/esm/components/Icon/Icon.js");
/* harmony import */ var _Popover_Popover_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ../Popover/Popover.js */ "./node_modules/@shopify/polaris/dist/esm/components/Popover/Popover.js");
/* harmony import */ var _utilities_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./utilities.js */ "./node_modules/@shopify/polaris/dist/esm/components/Tabs/utilities.js");
/* harmony import */ var _Tabs_scss_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./Tabs.scss.js */ "./node_modules/@shopify/polaris/dist/esm/components/Tabs/Tabs.scss.js");
/* harmony import */ var _components_List_List_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! ./components/List/List.js */ "./node_modules/@shopify/polaris/dist/esm/components/Tabs/components/List/List.js");
/* harmony import */ var _components_Panel_Panel_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./components/Panel/Panel.js */ "./node_modules/@shopify/polaris/dist/esm/components/Tabs/components/Panel/Panel.js");
/* harmony import */ var _components_Tab_Tab_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./components/Tab/Tab.js */ "./node_modules/@shopify/polaris/dist/esm/components/Tabs/components/Tab/Tab.js");
/* harmony import */ var _components_TabMeasurer_TabMeasurer_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ./components/TabMeasurer/TabMeasurer.js */ "./node_modules/@shopify/polaris/dist/esm/components/Tabs/components/TabMeasurer/TabMeasurer.js");













var _ref = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Icon_Icon_js__WEBPACK_IMPORTED_MODULE_1__.Icon, {
  source: _shopify_polaris_icons__WEBPACK_IMPORTED_MODULE_2__.S,
  color: "subdued"
});

var _ref2 = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Icon_Icon_js__WEBPACK_IMPORTED_MODULE_1__.Icon, {
  source: _shopify_polaris_icons__WEBPACK_IMPORTED_MODULE_3__.S,
  color: "subdued"
});

class TabsInner extends react__WEBPACK_IMPORTED_MODULE_0__.PureComponent {
  constructor(...args) {
    super(...args);
    this.state = {
      disclosureWidth: 0,
      containerWidth: Infinity,
      tabWidths: [],
      visibleTabs: [],
      hiddenTabs: [],
      showDisclosure: false,
      tabToFocus: -1
    };

    this.handleKeyPress = event => {
      const {
        tabToFocus,
        visibleTabs,
        hiddenTabs,
        showDisclosure
      } = this.state;
      const key = event.key;
      const tabsArrayInOrder = showDisclosure ? visibleTabs.concat(hiddenTabs) : [...visibleTabs];
      let newFocus = tabsArrayInOrder.indexOf(tabToFocus);

      if (key === 'ArrowRight') {
        newFocus += 1;

        if (newFocus === tabsArrayInOrder.length) {
          newFocus = 0;
        }
      }

      if (key === 'ArrowLeft') {
        if (newFocus === -1 || newFocus === 0) {
          newFocus = tabsArrayInOrder.length - 1;
        } else {
          newFocus -= 1;
        }
      }

      this.setState({
        tabToFocus: tabsArrayInOrder[newFocus]
      });
    };

    this.renderTabMarkup = (tab, index) => {
      const {
        selected,
        children
      } = this.props;
      const {
        tabToFocus
      } = this.state;
      const tabPanelID = tab.panelID || `${tab.id}-panel`;
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_components_Tab_Tab_js__WEBPACK_IMPORTED_MODULE_4__.Tab, {
        key: `${index}-${tab.id}`,
        id: tab.id,
        siblingTabHasFocus: tabToFocus > -1,
        focused: index === tabToFocus,
        selected: index === selected,
        onClick: this.handleTabClick,
        panelID: children ? tabPanelID : undefined,
        accessibilityLabel: tab.accessibilityLabel,
        url: tab.url
      }, tab.content);
    };

    this.handleFocus = event => {
      const {
        selected,
        tabs
      } = this.props; // If we are explicitly focusing a non-selected tab, this focuses it

      const target = event.target;

      if (target.classList.contains(_Tabs_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].Tab) || target.classList.contains(_Tabs_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].Item)) {
        let tabToFocus = -1;
        tabs.every((tab, index) => {
          if (tab.id === target.id) {
            tabToFocus = index;
            return false;
          }

          return true;
        });
        this.setState({
          tabToFocus
        });
        return;
      }

      if (target.classList.contains(_Tabs_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].DisclosureActivator)) {
        return;
      } // If we are coming in from somewhere other than another tab, focus the
      // selected tab, and the focus (click) is not on the disclosure activator,
      // focus the selected tab


      if (!event.relatedTarget) {
        this.setState({
          tabToFocus: selected
        });
        return;
      }

      const relatedTarget = event.relatedTarget;

      if (relatedTarget instanceof HTMLElement && !relatedTarget.classList.contains(_Tabs_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].Tab) && !relatedTarget.classList.contains(_Tabs_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].Item) && !relatedTarget.classList.contains(_Tabs_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].DisclosureActivator)) {
        this.setState({
          tabToFocus: selected
        });
      }
    };

    this.handleBlur = event => {
      // If we blur and the target is not another tab, forget the focus position
      if (event.relatedTarget == null) {
        this.setState({
          tabToFocus: -1
        });
        return;
      }

      const target = event.relatedTarget; // If we are going to anywhere other than another tab, lose the last focused tab

      if (target instanceof HTMLElement && !target.classList.contains(_Tabs_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].Tab) && !target.classList.contains(_Tabs_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].Item)) {
        this.setState({
          tabToFocus: -1
        });
      }
    };

    this.handleDisclosureActivatorClick = () => {
      this.setState(({
        showDisclosure
      }) => ({
        showDisclosure: !showDisclosure
      }));
    };

    this.handleClose = () => {
      this.setState({
        showDisclosure: false
      });
    };

    this.handleMeasurement = measurements => {
      const {
        tabs,
        selected
      } = this.props;
      const {
        tabToFocus
      } = this.state;
      const {
        hiddenTabWidths: tabWidths,
        containerWidth,
        disclosureWidth
      } = measurements;
      const {
        visibleTabs,
        hiddenTabs
      } = (0,_utilities_js__WEBPACK_IMPORTED_MODULE_6__.getVisibleAndHiddenTabIndices)(tabs, selected, disclosureWidth, tabWidths, containerWidth);
      this.setState({
        tabToFocus: tabToFocus === -1 ? -1 : selected,
        visibleTabs,
        hiddenTabs,
        disclosureWidth,
        containerWidth,
        tabWidths
      });
    };

    this.handleTabClick = id => {
      const {
        tabs,
        onSelect = noop
      } = this.props;
      const tab = tabs.find(aTab => aTab.id === id);

      if (tab == null) {
        return;
      }

      const selectedIndex = tabs.indexOf(tab);
      onSelect(selectedIndex);
    };
  }

  static getDerivedStateFromProps(nextProps, prevState) {
    const {
      disclosureWidth,
      tabWidths,
      containerWidth
    } = prevState;
    const {
      visibleTabs,
      hiddenTabs
    } = (0,_utilities_js__WEBPACK_IMPORTED_MODULE_6__.getVisibleAndHiddenTabIndices)(nextProps.tabs, nextProps.selected, disclosureWidth, tabWidths, containerWidth);
    return {
      visibleTabs,
      hiddenTabs,
      selected: nextProps.selected
    };
  }

  render() {
    const {
      tabs,
      selected,
      fitted,
      children,
      i18n,
      disclosureText
    } = this.props;
    const {
      tabToFocus,
      visibleTabs,
      hiddenTabs,
      showDisclosure
    } = this.state;
    const disclosureTabs = hiddenTabs.map(tabIndex => tabs[tabIndex]);
    const panelMarkup = children ? tabs.map((_tab, index) => {
      return selected === index ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_components_Panel_Panel_js__WEBPACK_IMPORTED_MODULE_7__.Panel, {
        id: tabs[index].panelID || `${tabs[index].id}-panel`,
        tabID: tabs[index].id,
        key: tabs[index].id
      }, children) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_components_Panel_Panel_js__WEBPACK_IMPORTED_MODULE_7__.Panel, {
        id: tabs[index].panelID || `${tabs[index].id}-panel`,
        tabID: tabs[index].id,
        key: tabs[index].id,
        hidden: true
      });
    }) : null;
    const tabsMarkup = visibleTabs.sort((tabA, tabB) => tabA - tabB).map(tabIndex => this.renderTabMarkup(tabs[tabIndex], tabIndex));
    const disclosureActivatorVisible = visibleTabs.length < tabs.length;
    const hasCustomDisclosure = Boolean(disclosureText);
    const classname = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_8__.classNames)(_Tabs_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].Tabs, fitted && _Tabs_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].fitted, disclosureActivatorVisible && _Tabs_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].fillSpace);
    const disclosureTabClassName = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_8__.classNames)(_Tabs_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].DisclosureTab, disclosureActivatorVisible && _Tabs_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"]["DisclosureTab-visible"]);
    const disclosureButtonClassName = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_8__.classNames)(_Tabs_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].DisclosureActivator, hasCustomDisclosure && _Tabs_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].Tab);
    const disclosureButtonContentWrapperClassName = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_8__.classNames)(_Tabs_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].Title, hasCustomDisclosure && _Tabs_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].titleWithIcon);
    const disclosureButtonContent = hasCustomDisclosure ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, disclosureText, _ref) : _ref2;
    const disclosureButton = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("button", {
      type: "button",
      className: disclosureButtonClassName,
      onClick: this.handleDisclosureActivatorClick,
      "aria-label": i18n.translate('Polaris.Tabs.toggleTabsLabel')
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("span", {
      className: disclosureButtonContentWrapperClassName
    }, disclosureButtonContent));
    const activator = disclosureText ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      className: _Tabs_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].TabContainer
    }, disclosureButton) : disclosureButton;
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      className: _Tabs_scss_js__WEBPACK_IMPORTED_MODULE_5__["default"].Wrapper
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_components_TabMeasurer_TabMeasurer_js__WEBPACK_IMPORTED_MODULE_9__.TabMeasurer, {
      tabToFocus: tabToFocus,
      activator: activator,
      selected: selected,
      tabs: tabs,
      siblingTabHasFocus: tabToFocus > -1,
      handleMeasurement: this.handleMeasurement
    }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("ul", {
      role: "tablist",
      className: classname,
      onFocus: this.handleFocus,
      onBlur: this.handleBlur,
      onKeyDown: handleKeyDown,
      onKeyUp: this.handleKeyPress
    }, tabsMarkup, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("li", {
      className: disclosureTabClassName,
      role: "presentation"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Popover_Popover_js__WEBPACK_IMPORTED_MODULE_10__.Popover, {
      preferredPosition: "below",
      activator: activator,
      active: disclosureActivatorVisible && showDisclosure,
      onClose: this.handleClose,
      autofocusTarget: "first-node"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_components_List_List_js__WEBPACK_IMPORTED_MODULE_11__.List, {
      focusIndex: hiddenTabs.indexOf(tabToFocus),
      disclosureTabs: disclosureTabs,
      onClick: this.handleTabClick,
      onKeyPress: this.handleKeyPress
    }))))), panelMarkup);
  }

}

function noop() {}

function handleKeyDown(event) {
  const {
    key
  } = event;

  if (key === 'ArrowLeft' || key === 'ArrowRight') {
    event.preventDefault();
    event.stopPropagation();
  }
}

function Tabs(props) {
  const i18n = (0,_utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_12__.useI18n)();
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(TabsInner, Object.assign({}, props, {
    i18n: i18n
  }));
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/Tabs/Tabs.scss.js":
/*!*****************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/Tabs/Tabs.scss.js ***!
  \*****************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
var styles = {
  "Tabs": "Polaris-Tabs",
  "Wrapper": "Polaris-Tabs__Wrapper",
  "fitted": "Polaris-Tabs--fitted",
  "TabContainer": "Polaris-Tabs__TabContainer",
  "Title": "Polaris-Tabs__Title",
  "fillSpace": "Polaris-Tabs--fillSpace",
  "Tab": "Polaris-Tabs__Tab",
  "Tab-selected": "Polaris-Tabs__Tab--selected",
  "titleWithIcon": "Polaris-Tabs--titleWithIcon",
  "Panel": "Polaris-Tabs__Panel",
  "Panel-hidden": "Polaris-Tabs__Panel--hidden",
  "List": "Polaris-Tabs__List",
  "Item": "Polaris-Tabs__Item",
  "DisclosureTab": "Polaris-Tabs__DisclosureTab",
  "DisclosureTab-visible": "Polaris-Tabs__DisclosureTab--visible",
  "DisclosureActivator": "Polaris-Tabs__DisclosureActivator",
  "TabMeasurer": "Polaris-Tabs__TabMeasurer"
};

/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (styles);


/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/Tabs/components/Item/Item.js":
/*!****************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/Tabs/components/Item/Item.js ***!
  \****************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "Item": () => (/* binding */ Item)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _utilities_features_context_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../../../utilities/features/context.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/features/context.js");
/* harmony import */ var _utilities_css_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../../../utilities/css.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/css.js");
/* harmony import */ var _UnstyledLink_UnstyledLink_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../UnstyledLink/UnstyledLink.js */ "./node_modules/@shopify/polaris/dist/esm/components/UnstyledLink/UnstyledLink.js");
/* harmony import */ var _Tabs_scss_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../Tabs.scss.js */ "./node_modules/@shopify/polaris/dist/esm/components/Tabs/Tabs.scss.js");






class Item extends react__WEBPACK_IMPORTED_MODULE_0__.PureComponent {
  constructor(...args) {
    super(...args);
    this.context = void 0;
    this.focusedNode = null;

    this.setFocusedNode = node => {
      this.focusedNode = node;
    };
  }

  componentDidMount() {
    const {
      focusedNode
    } = this;
    const {
      focused
    } = this.props;

    if (focusedNode && focusedNode instanceof HTMLElement && focused) {
      focusedNode.focus();
    }
  }

  componentDidUpdate() {
    const {
      focusedNode
    } = this;
    const {
      focused
    } = this.props;

    if (focusedNode && focusedNode instanceof HTMLElement && focused) {
      focusedNode.focus();
    }
  }

  render() {
    const {
      id,
      panelID,
      children,
      url,
      accessibilityLabel,
      onClick = noop
    } = this.props;
    const classname = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_1__.classNames)(_Tabs_scss_js__WEBPACK_IMPORTED_MODULE_2__["default"].Item);
    const sharedProps = {
      id,
      ref: this.setFocusedNode,
      onClick,
      className: classname,
      'aria-controls': panelID,
      'aria-selected': false,
      'aria-label': accessibilityLabel
    };
    const markup = url ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_UnstyledLink_UnstyledLink_js__WEBPACK_IMPORTED_MODULE_3__.UnstyledLink, Object.assign({}, sharedProps, {
      url: url
    }), children) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("button", Object.assign({}, sharedProps, {
      type: "button"
    }), children);
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("li", null, markup);
  }

}
Item.contextType = _utilities_features_context_js__WEBPACK_IMPORTED_MODULE_4__.FeaturesContext;

function noop() {}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/Tabs/components/List/List.js":
/*!****************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/Tabs/components/List/List.js ***!
  \****************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "List": () => (/* binding */ List)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _virtual_rollupPluginBabelHelpers_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../../../_virtual/_rollupPluginBabelHelpers.js */ "./node_modules/@shopify/polaris/dist/esm/_virtual/_rollupPluginBabelHelpers.js");
/* harmony import */ var _Tabs_scss_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../Tabs.scss.js */ "./node_modules/@shopify/polaris/dist/esm/components/Tabs/Tabs.scss.js");
/* harmony import */ var _Item_Item_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../Item/Item.js */ "./node_modules/@shopify/polaris/dist/esm/components/Tabs/components/Item/Item.js");





function List({
  focusIndex,
  disclosureTabs,
  onClick = noop,
  onKeyPress = noop
}) {
  const tabs = disclosureTabs.map((_ref, index) => {
    let {
      id,
      content
    } = _ref,
        tabProps = (0,_virtual_rollupPluginBabelHelpers_js__WEBPACK_IMPORTED_MODULE_1__.objectWithoutProperties)(_ref, ["id", "content"]);

    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Item_Item_js__WEBPACK_IMPORTED_MODULE_2__.Item, Object.assign({}, tabProps, {
      key: id,
      id: id,
      focused: index === focusIndex,
      onClick: onClick.bind(null, id)
    }), content);
  });
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("ul", {
    className: _Tabs_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"].List,
    onKeyDown: handleKeyDown,
    onKeyUp: onKeyPress
  }, tabs);
}

function noop() {}

function handleKeyDown(event) {
  const {
    key
  } = event;

  if (key === 'ArrowLeft' || key === 'ArrowRight') {
    event.preventDefault();
    event.stopPropagation();
  }
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/Tabs/components/Panel/Panel.js":
/*!******************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/Tabs/components/Panel/Panel.js ***!
  \******************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "Panel": () => (/* binding */ Panel)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _utilities_css_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../../../utilities/css.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/css.js");
/* harmony import */ var _Tabs_scss_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../Tabs.scss.js */ "./node_modules/@shopify/polaris/dist/esm/components/Tabs/Tabs.scss.js");




function Panel({
  hidden,
  id,
  tabID,
  children
}) {
  const className = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_1__.classNames)(_Tabs_scss_js__WEBPACK_IMPORTED_MODULE_2__["default"].Panel, hidden && _Tabs_scss_js__WEBPACK_IMPORTED_MODULE_2__["default"]["Panel-hidden"]);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: className,
    id: id,
    role: "tabpanel",
    "aria-labelledby": tabID,
    tabIndex: -1
  }, children);
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/Tabs/components/Tab/Tab.js":
/*!**************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/Tabs/components/Tab/Tab.js ***!
  \**************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "Tab": () => (/* binding */ Tab)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _utilities_css_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../../utilities/css.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/css.js");
/* harmony import */ var _utilities_focus_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../../../utilities/focus.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/focus.js");
/* harmony import */ var _UnstyledLink_UnstyledLink_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../../UnstyledLink/UnstyledLink.js */ "./node_modules/@shopify/polaris/dist/esm/components/UnstyledLink/UnstyledLink.js");
/* harmony import */ var _Tabs_scss_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../Tabs.scss.js */ "./node_modules/@shopify/polaris/dist/esm/components/Tabs/Tabs.scss.js");






function Tab({
  id,
  focused,
  siblingTabHasFocus,
  children,
  onClick,
  selected,
  url,
  panelID,
  measuring,
  accessibilityLabel
}) {
  const wasSelected = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(selected);
  const panelFocused = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(false);
  const node = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null); // A tab can start selected when it is moved from the disclosure dropdown
  // into the main list, so we need to send focus from the tab to the panel
  // on mount and update

  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (measuring) {
      return;
    } // Because of timing issues with the render, we may still have the old,
    // in-disclosure version of the tab that has focus. Check for this
    // as a second indicator of focus


    const itemHadFocus = focused || document.activeElement && document.activeElement.id === id; // If we just check for selected, the panel for the active tab will
    // be focused on page load, which we don’t want

    if (itemHadFocus && selected && panelID != null && !panelFocused.current) {
      focusPanelID(panelID);
      panelFocused.current = true;
    }

    if (selected && !wasSelected.current && panelID != null) {
      focusPanelID(panelID);
    } else if (focused && node.current != null) {
      (0,_utilities_focus_js__WEBPACK_IMPORTED_MODULE_1__.focusFirstFocusableNode)(node.current);
    }

    wasSelected.current = selected;
  }, [focused, id, measuring, panelID, selected]);
  const handleClick = onClick && onClick.bind(null, id);
  const className = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_2__.classNames)(_Tabs_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"].Tab, selected && _Tabs_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"]["Tab-selected"]);
  let tabIndex;

  if (selected && !siblingTabHasFocus && !measuring) {
    tabIndex = 0;
  } else if (focused && !measuring) {
    tabIndex = 0;
  } else {
    tabIndex = -1;
  }

  const tabContainerClassNames = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_2__.classNames)(_Tabs_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"].TabContainer, selected && _Tabs_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"].Underline);
  const markup = url ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_UnstyledLink_UnstyledLink_js__WEBPACK_IMPORTED_MODULE_4__.UnstyledLink, {
    id: id,
    url: url,
    role: "tab",
    tabIndex: tabIndex,
    onClick: handleClick,
    className: className,
    "aria-selected": selected,
    "aria-controls": panelID,
    "aria-label": accessibilityLabel,
    onMouseUp: _utilities_focus_js__WEBPACK_IMPORTED_MODULE_1__.handleMouseUpByBlurring
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("span", {
    className: _Tabs_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"].Title
  }, children)) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("button", {
    id: id,
    role: "tab",
    type: "button",
    tabIndex: tabIndex,
    className: className,
    onClick: handleClick,
    "aria-selected": selected,
    "aria-controls": panelID,
    "aria-label": accessibilityLabel,
    onMouseUp: _utilities_focus_js__WEBPACK_IMPORTED_MODULE_1__.handleMouseUpByBlurring
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("span", {
    className: _Tabs_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"].Title
  }, children));
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("li", {
    className: tabContainerClassNames,
    ref: node,
    role: "presentation"
  }, markup);
}

function focusPanelID(panelID) {
  const panel = document.getElementById(panelID);

  if (panel) {
    panel.focus({
      preventScroll: true
    });
  }
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/Tabs/components/TabMeasurer/TabMeasurer.js":
/*!******************************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/Tabs/components/TabMeasurer/TabMeasurer.js ***!
  \******************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "TabMeasurer": () => (/* binding */ TabMeasurer)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _EventListener_EventListener_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../../EventListener/EventListener.js */ "./node_modules/@shopify/polaris/dist/esm/components/EventListener/EventListener.js");
/* harmony import */ var _utilities_css_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../../utilities/css.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/css.js");
/* harmony import */ var _utilities_use_component_did_mount_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../../../utilities/use-component-did-mount.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/use-component-did-mount.js");
/* harmony import */ var _Tabs_scss_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../Tabs.scss.js */ "./node_modules/@shopify/polaris/dist/esm/components/Tabs/Tabs.scss.js");
/* harmony import */ var _Tab_Tab_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../Tab/Tab.js */ "./node_modules/@shopify/polaris/dist/esm/components/Tabs/components/Tab/Tab.js");







const TabMeasurer = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(function TabMeasurer({
  selected,
  tabs,
  activator,
  tabToFocus,
  siblingTabHasFocus,
  handleMeasurement: handleMeasurementProp
}) {
  const containerNode = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  const animationFrame = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  const handleMeasurement = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
    if (animationFrame.current) {
      cancelAnimationFrame(animationFrame.current);
    }

    animationFrame.current = requestAnimationFrame(() => {
      if (!containerNode.current) {
        return;
      }

      const containerWidth = containerNode.current.offsetWidth;
      const hiddenTabNodes = containerNode.current.children;
      const hiddenTabNodesArray = Array.from(hiddenTabNodes);
      const hiddenTabWidths = hiddenTabNodesArray.map(node => {
        return Math.ceil(node.getBoundingClientRect().width);
      });
      const disclosureWidth = hiddenTabWidths.pop() || 0;
      handleMeasurementProp({
        containerWidth,
        disclosureWidth,
        hiddenTabWidths
      });
    });
  }, [handleMeasurementProp]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    handleMeasurement();
  }, [handleMeasurement, tabs]);
  (0,_utilities_use_component_did_mount_js__WEBPACK_IMPORTED_MODULE_1__.useComponentDidMount)(() => {
    if (true) {
      setTimeout(handleMeasurement, 0);
    }
  });
  const tabsMarkup = tabs.map((tab, index) => {
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Tab_Tab_js__WEBPACK_IMPORTED_MODULE_2__.Tab, {
      measuring: true,
      key: `${index}${tab.id}Hidden`,
      id: `${tab.id}Measurer`,
      siblingTabHasFocus: siblingTabHasFocus,
      focused: index === tabToFocus,
      selected: index === selected,
      onClick: noop,
      url: tab.url
    }, tab.content);
  });
  const classname = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_3__.classNames)(_Tabs_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Tabs, _Tabs_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].TabMeasurer);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: classname,
    ref: containerNode
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_EventListener_EventListener_js__WEBPACK_IMPORTED_MODULE_5__.EventListener, {
    event: "resize",
    handler: handleMeasurement
  }), tabsMarkup, activator);
});

function noop() {}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/Tabs/utilities.js":
/*!*****************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/Tabs/utilities.js ***!
  \*****************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "getVisibleAndHiddenTabIndices": () => (/* binding */ getVisibleAndHiddenTabIndices)
/* harmony export */ });
function getVisibleAndHiddenTabIndices(tabs, selected, disclosureWidth, tabWidths, containerWidth) {
  const sumTabWidths = tabWidths.reduce((sum, width) => sum + width, 0);
  const arrayOfTabIndices = tabs.map((_, index) => {
    return index;
  });
  const visibleTabs = [];
  const hiddenTabs = [];

  if (containerWidth > sumTabWidths) {
    visibleTabs.push(...arrayOfTabIndices);
  } else {
    visibleTabs.push(selected);
    let tabListWidth = tabWidths[selected];
    arrayOfTabIndices.forEach(currentTabIndex => {
      if (currentTabIndex !== selected) {
        const currentTabWidth = tabWidths[currentTabIndex];

        if (tabListWidth + currentTabWidth >= containerWidth - disclosureWidth) {
          hiddenTabs.push(currentTabIndex);
          return;
        }

        visibleTabs.push(currentTabIndex);
        tabListWidth += currentTabWidth;
      }
    });
  }

  return {
    visibleTabs,
    hiddenTabs
  };
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/utilities/clamp.js":
/*!*******************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/utilities/clamp.js ***!
  \*******************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "clamp": () => (/* binding */ clamp)
/* harmony export */ });
function clamp(number, min, max) {
  if (number < min) return min;
  if (number > max) return max;
  return number;
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/utilities/resource-list/types.js":
/*!*********************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/utilities/resource-list/types.js ***!
  \*********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "SELECT_ALL_ITEMS": () => (/* binding */ SELECT_ALL_ITEMS)
/* harmony export */ });
const SELECT_ALL_ITEMS = 'All';




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/utilities/sticky-manager/hooks.js":
/*!**********************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/utilities/sticky-manager/hooks.js ***!
  \**********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "useStickyManager": () => (/* binding */ useStickyManager)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _errors_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../errors.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/errors.js");
/* harmony import */ var _context_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./context.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/sticky-manager/context.js");




function useStickyManager() {
  const stickyManager = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_context_js__WEBPACK_IMPORTED_MODULE_1__.StickyManagerContext);

  if (!stickyManager) {
    throw new _errors_js__WEBPACK_IMPORTED_MODULE_2__.MissingAppProviderError('No StickyManager was provided.');
  }

  return stickyManager;
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/utilities/use-component-did-mount.js":
/*!*************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/utilities/use-component-did-mount.js ***!
  \*************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "useComponentDidMount": () => (/* binding */ useComponentDidMount)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _use_is_after_initial_mount_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./use-is-after-initial-mount.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/use-is-after-initial-mount.js");



/**
 * Similarly to the life-cycle method componentDidMount, useComponentDidMount
 * will be invoked after the component has mounted, and only the initial mount.
 * @param callback Defines a callback to invoke once the component has
 * initially mounted.
 * @example
 * function Playground({active}) {
 *  useComponentDidMount(() => {
 *    if (active) {
 *      console.warning(`Component has mounted.`);
 *    }
 *  });
 *
 *  return null;
 * }
 */

function useComponentDidMount(callback) {
  const isAfterInitialMount = (0,_use_is_after_initial_mount_js__WEBPACK_IMPORTED_MODULE_1__.useIsAfterInitialMount)();
  const hasInvokedLifeCycle = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(false);

  if (isAfterInitialMount && !hasInvokedLifeCycle.current) {
    hasInvokedLifeCycle.current = true;
    return callback();
  }
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/utilities/use-lazy-ref.js":
/*!**************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/utilities/use-lazy-ref.js ***!
  \**************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "useLazyRef": () => (/* binding */ useLazyRef)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");


const UNIQUE_IDENTIFIER = Symbol('unique_identifier');
/**
 * useLazyRef provides a lazy initial value, similar to lazy
 * initial state the initialValue is the value used during
 * initialization and disregarded after that. Use this hook
 * for expensive initialization.
 * @param initialValue - A function that will return the initial
 * value and be disregarded after that
 * @returns MutableRefObject<T> - Returns a ref object with the
 * results from invoking initial value
 * @example
 * function ComponentExample() {
 *  const title = useLazyRef(() => someExpensiveComputation());
 *  return <h1>{title.current}</h1>;
 * }
 */

function useLazyRef(initialValue) {
  const lazyRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(UNIQUE_IDENTIFIER);

  if (lazyRef.current === UNIQUE_IDENTIFIER) {
    lazyRef.current = initialValue();
  }

  return lazyRef;
}




/***/ }),

/***/ "./resources/js/src/Actions/Carrriers.js":
/*!***********************************************!*\
  !*** ./resources/js/src/Actions/Carrriers.js ***!
  \***********************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "getProviderCarriers": () => (/* binding */ getProviderCarriers),
/* harmony export */   "saveEnabledProviders": () => (/* binding */ saveEnabledProviders)
/* harmony export */ });
/* harmony import */ var _Locations__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _index__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../index */ "./resources/js/src/index.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function _regeneratorRuntime() { "use strict"; /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/facebook/regenerator/blob/main/LICENSE */ _regeneratorRuntime = function _regeneratorRuntime() { return exports; }; var exports = {}, Op = Object.prototype, hasOwn = Op.hasOwnProperty, defineProperty = Object.defineProperty || function (obj, key, desc) { obj[key] = desc.value; }, $Symbol = "function" == typeof Symbol ? Symbol : {}, iteratorSymbol = $Symbol.iterator || "@@iterator", asyncIteratorSymbol = $Symbol.asyncIterator || "@@asyncIterator", toStringTagSymbol = $Symbol.toStringTag || "@@toStringTag"; function define(obj, key, value) { return Object.defineProperty(obj, key, { value: value, enumerable: !0, configurable: !0, writable: !0 }), obj[key]; } try { define({}, ""); } catch (err) { define = function define(obj, key, value) { return obj[key] = value; }; } function wrap(innerFn, outerFn, self, tryLocsList) { var protoGenerator = outerFn && outerFn.prototype instanceof Generator ? outerFn : Generator, generator = Object.create(protoGenerator.prototype), context = new Context(tryLocsList || []); return defineProperty(generator, "_invoke", { value: makeInvokeMethod(innerFn, self, context) }), generator; } function tryCatch(fn, obj, arg) { try { return { type: "normal", arg: fn.call(obj, arg) }; } catch (err) { return { type: "throw", arg: err }; } } exports.wrap = wrap; var ContinueSentinel = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} var IteratorPrototype = {}; define(IteratorPrototype, iteratorSymbol, function () { return this; }); var getProto = Object.getPrototypeOf, NativeIteratorPrototype = getProto && getProto(getProto(values([]))); NativeIteratorPrototype && NativeIteratorPrototype !== Op && hasOwn.call(NativeIteratorPrototype, iteratorSymbol) && (IteratorPrototype = NativeIteratorPrototype); var Gp = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(IteratorPrototype); function defineIteratorMethods(prototype) { ["next", "throw", "return"].forEach(function (method) { define(prototype, method, function (arg) { return this._invoke(method, arg); }); }); } function AsyncIterator(generator, PromiseImpl) { function invoke(method, arg, resolve, reject) { var record = tryCatch(generator[method], generator, arg); if ("throw" !== record.type) { var result = record.arg, value = result.value; return value && "object" == _typeof(value) && hasOwn.call(value, "__await") ? PromiseImpl.resolve(value.__await).then(function (value) { invoke("next", value, resolve, reject); }, function (err) { invoke("throw", err, resolve, reject); }) : PromiseImpl.resolve(value).then(function (unwrapped) { result.value = unwrapped, resolve(result); }, function (error) { return invoke("throw", error, resolve, reject); }); } reject(record.arg); } var previousPromise; defineProperty(this, "_invoke", { value: function value(method, arg) { function callInvokeWithMethodAndArg() { return new PromiseImpl(function (resolve, reject) { invoke(method, arg, resolve, reject); }); } return previousPromise = previousPromise ? previousPromise.then(callInvokeWithMethodAndArg, callInvokeWithMethodAndArg) : callInvokeWithMethodAndArg(); } }); } function makeInvokeMethod(innerFn, self, context) { var state = "suspendedStart"; return function (method, arg) { if ("executing" === state) throw new Error("Generator is already running"); if ("completed" === state) { if ("throw" === method) throw arg; return doneResult(); } for (context.method = method, context.arg = arg;;) { var delegate = context.delegate; if (delegate) { var delegateResult = maybeInvokeDelegate(delegate, context); if (delegateResult) { if (delegateResult === ContinueSentinel) continue; return delegateResult; } } if ("next" === context.method) context.sent = context._sent = context.arg;else if ("throw" === context.method) { if ("suspendedStart" === state) throw state = "completed", context.arg; context.dispatchException(context.arg); } else "return" === context.method && context.abrupt("return", context.arg); state = "executing"; var record = tryCatch(innerFn, self, context); if ("normal" === record.type) { if (state = context.done ? "completed" : "suspendedYield", record.arg === ContinueSentinel) continue; return { value: record.arg, done: context.done }; } "throw" === record.type && (state = "completed", context.method = "throw", context.arg = record.arg); } }; } function maybeInvokeDelegate(delegate, context) { var methodName = context.method, method = delegate.iterator[methodName]; if (undefined === method) return context.delegate = null, "throw" === methodName && delegate.iterator["return"] && (context.method = "return", context.arg = undefined, maybeInvokeDelegate(delegate, context), "throw" === context.method) || "return" !== methodName && (context.method = "throw", context.arg = new TypeError("The iterator does not provide a '" + methodName + "' method")), ContinueSentinel; var record = tryCatch(method, delegate.iterator, context.arg); if ("throw" === record.type) return context.method = "throw", context.arg = record.arg, context.delegate = null, ContinueSentinel; var info = record.arg; return info ? info.done ? (context[delegate.resultName] = info.value, context.next = delegate.nextLoc, "return" !== context.method && (context.method = "next", context.arg = undefined), context.delegate = null, ContinueSentinel) : info : (context.method = "throw", context.arg = new TypeError("iterator result is not an object"), context.delegate = null, ContinueSentinel); } function pushTryEntry(locs) { var entry = { tryLoc: locs[0] }; 1 in locs && (entry.catchLoc = locs[1]), 2 in locs && (entry.finallyLoc = locs[2], entry.afterLoc = locs[3]), this.tryEntries.push(entry); } function resetTryEntry(entry) { var record = entry.completion || {}; record.type = "normal", delete record.arg, entry.completion = record; } function Context(tryLocsList) { this.tryEntries = [{ tryLoc: "root" }], tryLocsList.forEach(pushTryEntry, this), this.reset(!0); } function values(iterable) { if (iterable) { var iteratorMethod = iterable[iteratorSymbol]; if (iteratorMethod) return iteratorMethod.call(iterable); if ("function" == typeof iterable.next) return iterable; if (!isNaN(iterable.length)) { var i = -1, next = function next() { for (; ++i < iterable.length;) { if (hasOwn.call(iterable, i)) return next.value = iterable[i], next.done = !1, next; } return next.value = undefined, next.done = !0, next; }; return next.next = next; } } return { next: doneResult }; } function doneResult() { return { value: undefined, done: !0 }; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, defineProperty(Gp, "constructor", { value: GeneratorFunctionPrototype, configurable: !0 }), defineProperty(GeneratorFunctionPrototype, "constructor", { value: GeneratorFunction, configurable: !0 }), GeneratorFunction.displayName = define(GeneratorFunctionPrototype, toStringTagSymbol, "GeneratorFunction"), exports.isGeneratorFunction = function (genFun) { var ctor = "function" == typeof genFun && genFun.constructor; return !!ctor && (ctor === GeneratorFunction || "GeneratorFunction" === (ctor.displayName || ctor.name)); }, exports.mark = function (genFun) { return Object.setPrototypeOf ? Object.setPrototypeOf(genFun, GeneratorFunctionPrototype) : (genFun.__proto__ = GeneratorFunctionPrototype, define(genFun, toStringTagSymbol, "GeneratorFunction")), genFun.prototype = Object.create(Gp), genFun; }, exports.awrap = function (arg) { return { __await: arg }; }, defineIteratorMethods(AsyncIterator.prototype), define(AsyncIterator.prototype, asyncIteratorSymbol, function () { return this; }), exports.AsyncIterator = AsyncIterator, exports.async = function (innerFn, outerFn, self, tryLocsList, PromiseImpl) { void 0 === PromiseImpl && (PromiseImpl = Promise); var iter = new AsyncIterator(wrap(innerFn, outerFn, self, tryLocsList), PromiseImpl); return exports.isGeneratorFunction(outerFn) ? iter : iter.next().then(function (result) { return result.done ? result.value : iter.next(); }); }, defineIteratorMethods(Gp), define(Gp, toStringTagSymbol, "Generator"), define(Gp, iteratorSymbol, function () { return this; }), define(Gp, "toString", function () { return "[object Generator]"; }), exports.keys = function (val) { var object = Object(val), keys = []; for (var key in object) { keys.push(key); } return keys.reverse(), function next() { for (; keys.length;) { var key = keys.pop(); if (key in object) return next.value = key, next.done = !1, next; } return next.done = !0, next; }; }, exports.values = values, Context.prototype = { constructor: Context, reset: function reset(skipTempReset) { if (this.prev = 0, this.next = 0, this.sent = this._sent = undefined, this.done = !1, this.delegate = null, this.method = "next", this.arg = undefined, this.tryEntries.forEach(resetTryEntry), !skipTempReset) for (var name in this) { "t" === name.charAt(0) && hasOwn.call(this, name) && !isNaN(+name.slice(1)) && (this[name] = undefined); } }, stop: function stop() { this.done = !0; var rootRecord = this.tryEntries[0].completion; if ("throw" === rootRecord.type) throw rootRecord.arg; return this.rval; }, dispatchException: function dispatchException(exception) { if (this.done) throw exception; var context = this; function handle(loc, caught) { return record.type = "throw", record.arg = exception, context.next = loc, caught && (context.method = "next", context.arg = undefined), !!caught; } for (var i = this.tryEntries.length - 1; i >= 0; --i) { var entry = this.tryEntries[i], record = entry.completion; if ("root" === entry.tryLoc) return handle("end"); if (entry.tryLoc <= this.prev) { var hasCatch = hasOwn.call(entry, "catchLoc"), hasFinally = hasOwn.call(entry, "finallyLoc"); if (hasCatch && hasFinally) { if (this.prev < entry.catchLoc) return handle(entry.catchLoc, !0); if (this.prev < entry.finallyLoc) return handle(entry.finallyLoc); } else if (hasCatch) { if (this.prev < entry.catchLoc) return handle(entry.catchLoc, !0); } else { if (!hasFinally) throw new Error("try statement without catch or finally"); if (this.prev < entry.finallyLoc) return handle(entry.finallyLoc); } } } }, abrupt: function abrupt(type, arg) { for (var i = this.tryEntries.length - 1; i >= 0; --i) { var entry = this.tryEntries[i]; if (entry.tryLoc <= this.prev && hasOwn.call(entry, "finallyLoc") && this.prev < entry.finallyLoc) { var finallyEntry = entry; break; } } finallyEntry && ("break" === type || "continue" === type) && finallyEntry.tryLoc <= arg && arg <= finallyEntry.finallyLoc && (finallyEntry = null); var record = finallyEntry ? finallyEntry.completion : {}; return record.type = type, record.arg = arg, finallyEntry ? (this.method = "next", this.next = finallyEntry.finallyLoc, ContinueSentinel) : this.complete(record); }, complete: function complete(record, afterLoc) { if ("throw" === record.type) throw record.arg; return "break" === record.type || "continue" === record.type ? this.next = record.arg : "return" === record.type ? (this.rval = this.arg = record.arg, this.method = "return", this.next = "end") : "normal" === record.type && afterLoc && (this.next = afterLoc), ContinueSentinel; }, finish: function finish(finallyLoc) { for (var i = this.tryEntries.length - 1; i >= 0; --i) { var entry = this.tryEntries[i]; if (entry.finallyLoc === finallyLoc) return this.complete(entry.completion, entry.afterLoc), resetTryEntry(entry), ContinueSentinel; } }, "catch": function _catch(tryLoc) { for (var i = this.tryEntries.length - 1; i >= 0; --i) { var entry = this.tryEntries[i]; if (entry.tryLoc === tryLoc) { var record = entry.completion; if ("throw" === record.type) { var thrown = record.arg; resetTryEntry(entry); } return thrown; } } throw new Error("illegal catch attempt"); }, delegateYield: function delegateYield(iterable, resultName, nextLoc) { return this.delegate = { iterator: values(iterable), resultName: resultName, nextLoc: nextLoc }, "next" === this.method && (this.arg = undefined), ContinueSentinel; } }, exports; }
function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { Promise.resolve(value).then(_next, _throw); } }
function _asyncToGenerator(fn) { return function () { var self = this, args = arguments; return new Promise(function (resolve, reject) { var gen = fn.apply(self, args); function _next(value) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "next", value); } function _throw(err) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "throw", err); } _next(undefined); }); }; }


var getProviderCarriers = function getProviderCarriers(store_url, installed_provider_id) {
  return /*#__PURE__*/function () {
    var _ref = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee(dispatch) {
      var _yield$axios$get, data;
      return _regeneratorRuntime().wrap(function _callee$(_context) {
        while (1) {
          switch (_context.prev = _context.next) {
            case 0:
              _context.prev = 0;
              dispatch({
                type: 'GET_CARRIERS_AND_INSTALLED_CARRIERS',
                payload: {
                  carriers: null,
                  installed_carriers: null
                }
              });
              _context.next = 4;
              return _index__WEBPACK_IMPORTED_MODULE_1__["default"].get('get_prov_car_and_ins_car', {
                params: {
                  store_url: store_url,
                  installed_provider_id: installed_provider_id
                }
              });
            case 4:
              _yield$axios$get = _context.sent;
              data = _yield$axios$get.data;
              if (!data.error) {
                dispatch({
                  type: 'GET_CARRIERS_AND_INSTALLED_CARRIERS',
                  payload: data.data
                });
              }
              _context.next = 13;
              break;
            case 9:
              _context.prev = 9;
              _context.t0 = _context["catch"](0);
              console.error(_context.t0);
              dispatch({
                type: 'GET_CARRIERS_AND_INSTALLED_CARRIERS',
                payload: {
                  carriers: [],
                  installed_carriers: []
                }
              });
            case 13:
            case "end":
              return _context.stop();
          }
        }
      }, _callee, null, [[0, 9]]);
    }));
    return function (_x) {
      return _ref.apply(this, arguments);
    };
  }();
};
var saveEnabledProviders = function saveEnabledProviders(route, installed_provider_id, enabled_carriers, store_url) {
  return /*#__PURE__*/function () {
    var _ref2 = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee2(dispatch) {
      var _yield$axios$post, data;
      return _regeneratorRuntime().wrap(function _callee2$(_context2) {
        while (1) {
          switch (_context2.prev = _context2.next) {
            case 0:
              _context2.prev = 0;
              dispatch((0,_Locations__WEBPACK_IMPORTED_MODULE_0__.dispatchAlert)(false, null, 'loading'));
              _context2.next = 4;
              return _index__WEBPACK_IMPORTED_MODULE_1__["default"].post("save_enabled_carriers/".concat(route), {
                installed_provider_id: installed_provider_id,
                enabled_carriers: enabled_carriers,
                store_url: store_url
              });
            case 4:
              _yield$axios$post = _context2.sent;
              data = _yield$axios$post.data;
              if (!data.error) {
                dispatch({
                  type: 'UPDATE_INSTALLED_CARRIERS',
                  payload: enabled_carriers
                });
              }
              dispatch((0,_Locations__WEBPACK_IMPORTED_MODULE_0__.dispatchAlert)(true, data.message, data.error ? 'error' : 'success'));
              _context2.next = 13;
              break;
            case 10:
              _context2.prev = 10;
              _context2.t0 = _context2["catch"](0);
              console.error(_context2.t0);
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

/***/ }),

/***/ "./resources/js/src/Constants/constants.js":
/*!*************************************************!*\
  !*** ./resources/js/src/Constants/constants.js ***!
  \*************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
var slugs = {
  FEDEX_SLUG: 'Fedex',
  GC_SLUG: 'TmsLogistics',
  CDN_SLUG: 'CdnLogistics',
  ESTES_SLUG: 'Estes',
  FEDEX_SMALL: 'FedexSmall',
  SAIA_SLUG: 'Saia',
  DAYLIGHT_SLUG: 'Daylight',
  TQL_SLUG: 'Tql',
  FREIGHTQUOTE_SLUG: 'FreightQuote',
  TRINET_SLUG: 'TrinetSmall',
  REDHAWK_SLUG: 'Redhawk',
  ECHO_SLUG: 'EchoLogistics',
  UPSSMALL_SLUG: 'UpsSmall',
  USPSSMALL_SLUG: 'UspsSmall'
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (slugs);

/***/ }),

/***/ "./resources/js/src/Constants/descriptions.js":
/*!****************************************************!*\
  !*** ./resources/js/src/Constants/descriptions.js ***!
  \****************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
var descriptions = {
  number_of_options: 'Number of options to display in the shopping cart.',
  label_as:
  // eslint-disable-next-line
  'Identify how you want the quote labeled in the checkout process. A common choice is “Freight”, “LTL Freight”, \
		or “Shipping”. Entering the carrier’s name is also common.',
  show_delivery_estimate: 'When checked, the carrier’s estimated transit time will be displayed.',
  rating_method1: 'Display a least expensive option.',
  rating_method2: 'Displays a list of specified number of least expensive options.',
  rating_method3: 'Displays a single rate based on an average of a specified number of least expensive options.',
  handling_fee:
  // eslint-disable-next-line
  'Increases the amount of each returned quote by a specified amount prior to displaying it/them in \
	the shopping cart. The number entered will be interpreted as dollars and cents unless it is followed by a %sign. \
	For example, entering 5.00 will cause $5.00 to be added to the quotes. Entering 5.00% will cause each quote to be \
	multiplied by 1.05 (= 1 + 5%).',
  quote_lift_gate: ' When checked, every quote will include the carrier’s lift gate delivery fee.',
  offer_lift_gate:
  // eslint-disable-next-line
  'When checked, an additional option will be presented to the shopper that will include the lift \
	gate delivery fee. The shopper will be able to choose between options that exclude or include lift gate delivery.',
  include_lift_gate_delivery:
  // eslint-disable-next-line
  'When checked, if a residential delivery address is detected the lift gate delivery\
	fee will be included in the shipping rate estimate. In such cases, the option to Offer lift gate delivery as an \
	option will be suppressed, even if enabled. Enabling both the Offer lift gate delivery as an option setting and \
	the Include lift gate delivery when residential delivery is detected setting allows commercial customers to choose \
	 whether or not lift gate service is needed while always requiring it for residential customers.'
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (descriptions);

/***/ }),

/***/ "./resources/js/src/Hooks/useLoadComponent.js":
/*!****************************************************!*\
  !*** ./resources/js/src/Hooks/useLoadComponent.js ***!
  \****************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _components_installed_providers_CDN_QuoteSettings__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../components/installed_providers/CDN/QuoteSettings */ "./resources/js/src/components/installed_providers/CDN/QuoteSettings.js");
/* harmony import */ var _components_installed_providers_GainConsulting_QuoteSettings__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../components/installed_providers/GainConsulting/QuoteSettings */ "./resources/js/src/components/installed_providers/GainConsulting/QuoteSettings.js");
/* harmony import */ var _components_installed_providers_Fedex_QuoteSettings__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../components/installed_providers/Fedex/QuoteSettings */ "./resources/js/src/components/installed_providers/Fedex/QuoteSettings.js");
/* harmony import */ var _components_installed_providers_Estes_QuoteSettings__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../components/installed_providers/Estes/QuoteSettings */ "./resources/js/src/components/installed_providers/Estes/QuoteSettings.js");
/* harmony import */ var _components_installed_providers_FedexSmall_QuoteSettings__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../components/installed_providers/FedexSmall/QuoteSettings */ "./resources/js/src/components/installed_providers/FedexSmall/QuoteSettings.js");
/* harmony import */ var _components_installed_providers_Saia_QuoteSettings__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../components/installed_providers/Saia/QuoteSettings */ "./resources/js/src/components/installed_providers/Saia/QuoteSettings.js");
/* harmony import */ var _components_installed_providers_DayLight_QuoteSettings__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../components/installed_providers/DayLight/QuoteSettings */ "./resources/js/src/components/installed_providers/DayLight/QuoteSettings.js");
/* harmony import */ var _components_installed_providers_TQL_QuoteSettings__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../components/installed_providers/TQL/QuoteSettings */ "./resources/js/src/components/installed_providers/TQL/QuoteSettings.js");
/* harmony import */ var _components_installed_providers_FreightQuoteLtl_QuoteSettings__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ../components/installed_providers/FreightQuoteLtl/QuoteSettings */ "./resources/js/src/components/installed_providers/FreightQuoteLtl/QuoteSettings.js");
/* harmony import */ var _components_installed_providers_Redhawk_QuoteSettings__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ../components/installed_providers/Redhawk/QuoteSettings */ "./resources/js/src/components/installed_providers/Redhawk/QuoteSettings.js");
/* harmony import */ var _components_installed_providers_Trinet_QuoteSettings__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! ../components/installed_providers/Trinet/QuoteSettings */ "./resources/js/src/components/installed_providers/Trinet/QuoteSettings.js");
/* harmony import */ var _components_installed_providers_EchoLogistics_QuoteSettings__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! ../components/installed_providers/EchoLogistics/QuoteSettings */ "./resources/js/src/components/installed_providers/EchoLogistics/QuoteSettings.js");
/* harmony import */ var _components_installed_providers_UpsSmall_QuoteSettings__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! ../components/installed_providers/UpsSmall/QuoteSettings */ "./resources/js/src/components/installed_providers/UpsSmall/QuoteSettings.js");
/* harmony import */ var _components_installed_providers_USPS_QuoteSettings__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! ../components/installed_providers/USPS/QuoteSettings */ "./resources/js/src/components/installed_providers/USPS/QuoteSettings.js");
/* harmony import */ var _Constants_constants__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! ../Constants/constants */ "./resources/js/src/Constants/constants.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }

















var useLoadComponent = function useLoadComponent() {
  var loadComponent = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (slug, quoteSettingsState, setQuoteSettingsState, handleStateChange) {
    var componentProps = {
      state: quoteSettingsState,
      setQuoteSettingsState: setQuoteSettingsState,
      handleChange: handleStateChange
    };
    switch (slug) {
      case _Constants_constants__WEBPACK_IMPORTED_MODULE_15__["default"].CDN_SLUG:
        return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_16__.jsx)(_components_installed_providers_CDN_QuoteSettings__WEBPACK_IMPORTED_MODULE_1__["default"], _objectSpread({}, componentProps));
      case _Constants_constants__WEBPACK_IMPORTED_MODULE_15__["default"].GC_SLUG:
        return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_16__.jsx)(_components_installed_providers_GainConsulting_QuoteSettings__WEBPACK_IMPORTED_MODULE_2__["default"], _objectSpread({}, componentProps));
      case _Constants_constants__WEBPACK_IMPORTED_MODULE_15__["default"].FEDEX_SLUG:
        return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_16__.jsx)(_components_installed_providers_Fedex_QuoteSettings__WEBPACK_IMPORTED_MODULE_3__["default"], _objectSpread({}, componentProps));
      case _Constants_constants__WEBPACK_IMPORTED_MODULE_15__["default"].ESTES_SLUG:
        return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_16__.jsx)(_components_installed_providers_Estes_QuoteSettings__WEBPACK_IMPORTED_MODULE_4__["default"], _objectSpread({}, componentProps));
      case _Constants_constants__WEBPACK_IMPORTED_MODULE_15__["default"].FEDEX_SMALL:
        return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_16__.jsx)(_components_installed_providers_FedexSmall_QuoteSettings__WEBPACK_IMPORTED_MODULE_5__["default"], _objectSpread({}, componentProps));
      case _Constants_constants__WEBPACK_IMPORTED_MODULE_15__["default"].SAIA_SLUG:
        return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_16__.jsx)(_components_installed_providers_Saia_QuoteSettings__WEBPACK_IMPORTED_MODULE_6__["default"], _objectSpread({}, componentProps));
      case _Constants_constants__WEBPACK_IMPORTED_MODULE_15__["default"].DAYLIGHT_SLUG:
        return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_16__.jsx)(_components_installed_providers_DayLight_QuoteSettings__WEBPACK_IMPORTED_MODULE_7__["default"], _objectSpread({}, componentProps));
      case _Constants_constants__WEBPACK_IMPORTED_MODULE_15__["default"].TQL_SLUG:
        return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_16__.jsx)(_components_installed_providers_TQL_QuoteSettings__WEBPACK_IMPORTED_MODULE_8__["default"], _objectSpread({}, componentProps));
      case _Constants_constants__WEBPACK_IMPORTED_MODULE_15__["default"].FREIGHTQUOTE_SLUG:
        return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_16__.jsx)(_components_installed_providers_FreightQuoteLtl_QuoteSettings__WEBPACK_IMPORTED_MODULE_9__["default"], _objectSpread({}, componentProps));
      case _Constants_constants__WEBPACK_IMPORTED_MODULE_15__["default"].REDHAWK_SLUG:
        return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_16__.jsx)(_components_installed_providers_Redhawk_QuoteSettings__WEBPACK_IMPORTED_MODULE_10__["default"], _objectSpread({}, componentProps));
      case _Constants_constants__WEBPACK_IMPORTED_MODULE_15__["default"].TRINET_SLUG:
        return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_16__.jsx)(_components_installed_providers_Trinet_QuoteSettings__WEBPACK_IMPORTED_MODULE_11__["default"], _objectSpread({}, componentProps));
      case _Constants_constants__WEBPACK_IMPORTED_MODULE_15__["default"].ECHO_SLUG:
        return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_16__.jsx)(_components_installed_providers_EchoLogistics_QuoteSettings__WEBPACK_IMPORTED_MODULE_12__["default"], _objectSpread({}, componentProps));
      case _Constants_constants__WEBPACK_IMPORTED_MODULE_15__["default"].UPSSMALL_SLUG:
        return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_16__.jsx)(_components_installed_providers_UpsSmall_QuoteSettings__WEBPACK_IMPORTED_MODULE_13__["default"], _objectSpread({}, componentProps));
      case _Constants_constants__WEBPACK_IMPORTED_MODULE_15__["default"].USPSSMALL_SLUG:
        return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_16__.jsx)(_components_installed_providers_USPS_QuoteSettings__WEBPACK_IMPORTED_MODULE_14__["default"], _objectSpread({}, componentProps));
      default:
        break;
    }
  }, []);
  return loadComponent;
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (useLoadComponent);

/***/ }),

/***/ "./resources/js/src/components/Carriers.js":
/*!*************************************************!*\
  !*** ./resources/js/src/components/Carriers.js ***!
  \*************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/ResourceList/ResourceList.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Card/Card.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Stack/Stack.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Loading/Loading.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/ResourceItem/ResourceItem.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextStyle/TextStyle.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _components_PageSkeleton__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../components/PageSkeleton */ "./resources/js/src/components/PageSkeleton.js");
/* harmony import */ var _Actions_Carrriers__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../Actions/Carrriers */ "./resources/js/src/Actions/Carrriers.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _createForOfIteratorHelper(o, allowArrayLike) { var it = typeof Symbol !== "undefined" && o[Symbol.iterator] || o["@@iterator"]; if (!it) { if (Array.isArray(o) || (it = _unsupportedIterableToArray(o)) || allowArrayLike && o && typeof o.length === "number") { if (it) o = it; var i = 0; var F = function F() {}; return { s: F, n: function n() { if (i >= o.length) return { done: true }; return { done: false, value: o[i++] }; }, e: function e(_e2) { throw _e2; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var normalCompletion = true, didErr = false, err; return { s: function s() { it = it.call(o); }, n: function n() { var step = it.next(); normalCompletion = step.done; return step; }, e: function e(_e3) { didErr = true; err = _e3; }, f: function f() { try { if (!normalCompletion && it["return"] != null) it["return"](); } finally { if (didErr) throw err; } } }; }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
function _iterableToArrayLimit(arr, i) { var _i = null == arr ? null : "undefined" != typeof Symbol && arr[Symbol.iterator] || arr["@@iterator"]; if (null != _i) { var _s, _e, _x, _r, _arr = [], _n = !0, _d = !1; try { if (_x = (_i = _i.call(arr)).next, 0 === i) { if (Object(_i) !== _i) return; _n = !1; } else for (; !(_n = (_s = _x.call(_i)).done) && (_arr.push(_s.value), _arr.length !== i); _n = !0) { ; } } catch (err) { _d = !0, _e = err; } finally { try { if (!_n && null != _i["return"] && (_r = _i["return"](), Object(_r) !== _r)) return; } finally { if (_d) throw _e; } } return _arr; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }









var Carriers = function Carriers(_ref) {
  var slug = _ref.slug,
    id = _ref.id;
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    carriers = _useSelector.carriers,
    installedCarriers = _useSelector.installedCarriers;
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState2 = _slicedToArray(_useState, 2),
    selectedItems = _useState2[0],
    setSelectedItems = _useState2[1];
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useDispatch)();
  var _useSelector2 = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    shopOrigin = _useSelector2.shopOrigin,
    alertMessageType = _useSelector2.alertMessageType;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    setSelectedItems(installedCarriers === null || installedCarriers === void 0 ? void 0 : installedCarriers.map(function (ic) {
      return ic.id;
    }));
  }, [installedCarriers, carriers]);
  var resourceName = {
    singular: 'carrier',
    plural: 'carriers'
  };
  var onSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    var selectedCarriers = [];
    selectedItems.forEach(function (item) {
      var _iterator = _createForOfIteratorHelper(carriers),
        _step;
      try {
        for (_iterator.s(); !(_step = _iterator.n()).done;) {
          var carr = _step.value;
          if (carr.id === item) {
            selectedCarriers.push({
              id: carr.id,
              value: carr.value
            });
          }
        }
      } catch (err) {
        _iterator.e(err);
      } finally {
        _iterator.f();
      }
    });
    dispatch((0,_Actions_Carrriers__WEBPACK_IMPORTED_MODULE_3__.saveEnabledProviders)(slug, id, selectedCarriers, shopOrigin));
  }, [dispatch, slug, id, shopOrigin, selectedItems, carriers]);
  return carriers && installedCarriers ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.ResourceList, {
      resourceName: resourceName,
      items: carriers,
      renderItem: renderItem,
      selectedItems: selectedItems,
      onSelectionChange: setSelectedItems,
      selectable: true
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Card.Section, {
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Stack, {
        distribution: "trailing",
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Button, {
          primary: true,
          onClick: onSubmit,
          disabled: !(selectedItems !== null && selectedItems !== void 0 && selectedItems.length),
          loading: alertMessageType === 'loading',
          children: "Save"
        })
      })
    })]
  }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_PageSkeleton__WEBPACK_IMPORTED_MODULE_2__["default"], {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Loading, {})
  });
};
function renderItem(item) {
  var id = item.id,
    carrier_name = item.carrier_name,
    image_src = item.image_src;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.ResourceItem, {
    id: id,
    accessibilityLabel: "View details for ".concat(carrier_name),
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Stack, {
      distribution: "equalSpacing",
      alignment: "center",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Stack.Item, {
        fill: true,
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("h3", {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.TextStyle, {
            variation: "strong",
            children: carrier_name
          })
        })
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Stack.Item, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("img", {
          src: "/carrier_logos/".concat(image_src),
          alt: carrier_name,
          width: "100"
        })
      })]
    })
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Carriers);

/***/ }),

/***/ "./resources/js/src/components/CutOffTime.js":
/*!***************************************************!*\
  !*** ./resources/js/src/components/CutOffTime.js ***!
  \***************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Checkbox/Checkbox.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Layout/Layout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Card/Card.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Stack/Stack.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _utils_helper__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../utils/helper */ "./resources/js/src/utils/helper.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }





var CutOffTime = function CutOffTime(_ref) {
  var state = _ref.state,
    handleChange = _ref.handleChange,
    setQuoteSettingsState = _ref.setQuoteSettingsState;
  var weekDaysMarkup = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    return ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(function (day, i) {
      return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Checkbox, {
        label: day,
        checked: state.week_days && (state === null || state === void 0 ? void 0 : state.week_days.includes(i + 1)) || false,
        onChange: function onChange(checked) {
          var wd = state === null || state === void 0 ? void 0 : state.week_days;
          var dayIndex = wd.indexOf(i + 1);
          if (dayIndex < 0 && checked) {
            wd.push(i + 1);
          }
          if (dayIndex >= 0 && !checked) {
            wd.splice(dayIndex, 1);
          }
          setQuoteSettingsState(function (prevState) {
            return _objectSpread(_objectSpread({}, prevState), {}, {
              week_days: wd.sort(),
              all_week_days_select: (wd === null || wd === void 0 ? void 0 : wd.length) === 5 ? true : false
            });
          });
        }
      });
    });
  }, [setQuoteSettingsState, state.week_days]);
  var selectAllWeekDays = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (checked) {
    handleChange(checked, 'all_week_days_select');
    setQuoteSettingsState(function (prevState) {
      return _objectSpread(_objectSpread({}, prevState), {}, {
        week_days: checked ? [1, 2, 3, 4, 5] : []
      });
    });
  }, [handleChange, setQuoteSettingsState]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Layout.AnnotatedSection, {
    title: "Cut off time & ship date offset",
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.Card.Section, {
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.FormLayout, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.TextField, {
          label: "Order cut off time",
          type: "time",
          helpText: "Enter the cut off time (e.g. 2:00) for orders. Orders placed after this time will be quoted as shipping the next business day.",
          value: state === null || state === void 0 ? void 0 : state.order_cut_off_time,
          onChange: function onChange(val) {
            return handleChange(val, 'order_cut_off_time');
          },
          disabled: (state === null || state === void 0 ? void 0 : state.delivery_estimate_options) === 1 || false
        })
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.TextField, {
          label: "Fulfillment offset days",
          type: "text",
          helpText: "The number of days the ship date needs to be moved to allow for the processing of the order.",
          placeholder: "Fulfillment offset days, e.g. 2",
          value: state === null || state === void 0 ? void 0 : state.fulfillment_offset_days,
          min: 1,
          max: 8,
          onChange: function onChange(val) {
            if ((0,_utils_helper__WEBPACK_IMPORTED_MODULE_1__.nonNegaiveValue)(val)) handleChange(val, 'fulfillment_offset_days');
          },
          disabled: (state === null || state === void 0 ? void 0 : state.delivery_estimate_options) === 1 || false
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Stack, {
          vertical: true,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Stack.Item, {
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("label", {
              className: "Polaris-Label__Text",
              children: "What days do you ship orders?"
            })
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Stack.Item, {
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Stack, {
              children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Checkbox, {
                label: "Select all",
                checked: state.all_week_days_select,
                onChange: function onChange(checked) {
                  return selectAllWeekDays(checked);
                }
              }), weekDaysMarkup()]
            })
          })]
        })]
      })]
    })
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (CutOffTime);

/***/ }),

/***/ "./resources/js/src/components/DeliveryEstimateOptions.js":
/*!****************************************************************!*\
  !*** ./resources/js/src/components/DeliveryEstimateOptions.js ***!
  \****************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Layout/Layout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Card/Card.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/RadioButton/RadioButton.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");




var DeliveryEstimateOptions = function DeliveryEstimateOptions(_ref) {
  var state = _ref.state,
    handleChange = _ref.handleChange;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_2__.Layout.AnnotatedSection, {
    title: "Delivery estimate options",
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Card.Section, {
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.FormLayout, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.RadioButton, {
          label: "Don't display delivery estimates",
          name: "delivery_estimate_options",
          id: 1,
          checked: (state === null || state === void 0 ? void 0 : state.delivery_estimate_options) === 1,
          onChange: function onChange(checked, val) {
            handleChange(val, 'delivery_estimate_options');
            handleChange('', 'order_cut_off_time');
            handleChange('', 'fulfillment_offset_days');
          }
        })
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.FormLayout, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.RadioButton, {
          label: "Display estimated number of days",
          name: "delivery_estimate_options",
          id: 2,
          checked: (state === null || state === void 0 ? void 0 : state.delivery_estimate_options) === 2,
          onChange: function onChange(checked, val) {
            return handleChange(val, 'delivery_estimate_options');
          }
        })
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.FormLayout, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.RadioButton, {
          label: "Display estimated delivery date",
          name: "delivery_estimate_options",
          id: 3,
          checked: (state === null || state === void 0 ? void 0 : state.delivery_estimate_options) === 3,
          onChange: function onChange(checked, val) {
            return handleChange(val, 'delivery_estimate_options');
          }
        })
      })]
    })
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (DeliveryEstimateOptions);

/***/ }),

/***/ "./resources/js/src/components/Discount.js":
/*!*************************************************!*\
  !*** ./resources/js/src/components/Discount.js ***!
  \*************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Tooltip/Tooltip.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Layout/Layout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Card/Card.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/RadioButton/RadioButton.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _Constants_constants__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../Constants/constants */ "./resources/js/src/Constants/constants.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }




var option1 = /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)("p", {
    children: ["My account has negotiated LTL rates", ' ', /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_2__.Tooltip, {
      preferredPosition: "mostSpace",
      content: "Choose this option if you have negotiated LTL rates with FedEx.",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Button, {
        plain: true,
        children: " [ ? ]"
      })
    })]
  }),
  option2 = /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)("p", {
    children: ["My account receives an incentive discount", ' ', /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_2__.Tooltip, {
      preferredPosition: "mostSpace",
      content: "Choose this option if you don\u2019t have negotiated LTL freight rates with FedEx and instead receive an incentive discount. To verify, sign into FedEx.com and retrieve an LTL freight quote. Under the rate estimates will be a note with the heading, \u201CMore information about your results:\uFFFD? The note will confirm that your rates are not negotiated, and identify the incentive discount used to generate the rate estimates. Enter the incentive discount as an integer into the app settings. Otherwise the rates returned to the shopping cart will be list price. Sixty (60) percent is a common incentive discount.",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Button, {
        plain: true,
        children: " [ ? ]"
      })
    })]
  });
var Discount = function Discount(_ref) {
  var quoteSettingsState = _ref.quoteSettingsState,
    setQuoteSettingsState = _ref.setQuoteSettingsState,
    slug = _ref.slug;
  return slug === _Constants_constants__WEBPACK_IMPORTED_MODULE_0__["default"].FEDEX_SLUG && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Layout.AnnotatedSection, {
    title: "Discounts",
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.Card.Section, {
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.RadioButton, {
          label: option1,
          checked: quoteSettingsState.account_discount === 1,
          onChange: function onChange() {
            return setQuoteSettingsState(_objectSpread(_objectSpread({}, quoteSettingsState), {}, {
              account_discount: 1
            }));
          }
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.RadioButton, {
          label: option2,
          checked: quoteSettingsState.account_discount === 2,
          onChange: function onChange() {
            return setQuoteSettingsState(_objectSpread(_objectSpread({}, quoteSettingsState), {}, {
              account_discount: 2
            }));
          }
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.TextField, {
          label: "Incentive discount percentage",
          type: "number",
          min: 1,
          max: 100,
          value: quoteSettingsState.incentive_discount_percentage,
          onChange: function onChange(val) {
            return setQuoteSettingsState(function (prevState) {
              return _objectSpread(_objectSpread({}, prevState), {}, {
                incentive_discount_percentage: val
              });
            });
          },
          disabled: quoteSettingsState.account_discount === 1
        })]
      })
    })
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Discount);

/***/ }),

/***/ "./resources/js/src/components/GroundTransit.js":
/*!******************************************************!*\
  !*** ./resources/js/src/components/GroundTransit.js ***!
  \******************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Layout/Layout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Card/Card.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/RadioButton/RadioButton.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _utils_helper__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../utils/helper */ "./resources/js/src/utils/helper.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");





var GroundTransit = function GroundTransit(_ref) {
  var state = _ref.state,
    handleChange = _ref.handleChange;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Layout.AnnotatedSection, {
    title: "Ground transit time restrictions",
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Card.Section, {
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.TextField, {
          label: "Number of transit days",
          type: "text",
          helpText: "Enter the number of transit days to restrict ground service to. Leave blank to disable this service.",
          value: state.number_of_transit_days,
          onChange: function onChange(val) {
            if ((0,_utils_helper__WEBPACK_IMPORTED_MODULE_1__.nonNegaiveValue)(val)) handleChange((0,_utils_helper__WEBPACK_IMPORTED_MODULE_1__.nonDecimalValue)(val), 'number_of_transit_days');
          }
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.RadioButton, {
          label: "Restrict by the carrier's in transit days metric",
          checked: state.ground_transit_time_restriction === 1,
          onChange: function onChange(checked) {
            return handleChange(1, 'ground_transit_time_restriction');
          }
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.RadioButton, {
          label: "Restrict by the calendar days in transit",
          checked: state.ground_transit_time_restriction === 2,
          onChange: function onChange(checked) {
            return handleChange(2, 'ground_transit_time_restriction');
          }
        })]
      })
    })
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (GroundTransit);

/***/ }),

/***/ "./resources/js/src/components/HandlingUnit.js":
/*!*****************************************************!*\
  !*** ./resources/js/src/components/HandlingUnit.js ***!
  \*****************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Layout/Layout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Card/Card.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _Constants_descriptions__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../Constants/descriptions */ "./resources/js/src/Constants/descriptions.js");
/* harmony import */ var _Constants_constants__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../Constants/constants */ "./resources/js/src/Constants/constants.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");






var HandlingUnit = function HandlingUnit(_ref) {
  var quoteSettingsState = _ref.quoteSettingsState,
    handleStateChange = _ref.handleStateChange,
    slug = _ref.slug;
  return ![_Constants_constants__WEBPACK_IMPORTED_MODULE_2__["default"].FEDEX_SMALL, _Constants_constants__WEBPACK_IMPORTED_MODULE_2__["default"].USPS_SLUG, _Constants_constants__WEBPACK_IMPORTED_MODULE_2__["default"].TRINET_SLUG, _Constants_constants__WEBPACK_IMPORTED_MODULE_2__["default"].UPSSMALL_SLUG, _Constants_constants__WEBPACK_IMPORTED_MODULE_2__["default"].USPSSMALL_SLUG].includes(slug) && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Layout.AnnotatedSection, {
      title: "Handling unit settings",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.Card.Section, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.FormLayout, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.TextField, {
            label: "Weight of handling unit",
            type: "text",
            maxLength: 5,
            pattern: "[0-9+.?(0-9){2}?]+$",
            helpText: "Enter in pounds the weight of your pallet, skid, crate or other type of handling units, Leave blank to disable. ",
            value: quoteSettingsState.weight_of_handling_unit,
            onChange: function onChange(e) {
              if (!isNaN(e)) handleStateChange(e, 'weight_of_handling_unit');
            }
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.FormLayout, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.TextField, {
            label: "Maximum weight per handling unit",
            type: "text",
            maxLength: 5,
            pattern: "[0-9+.?(0-9){2}?]+$",
            helpText: "Enter in pounds the maximum weight that can be placed on the handling unit. Leave blank to disable.",
            value: quoteSettingsState.max_weight_per_handling_unit,
            onChange: function onChange(e) {
              if (!isNaN(e)) handleStateChange(e, 'max_weight_per_handling_unit');
            }
          })
        })]
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Layout.AnnotatedSection, {
      title: "Handling fee / markup",
      description: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("p", {
        children: _Constants_descriptions__WEBPACK_IMPORTED_MODULE_1__["default"].handling_fee
      }),
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.Card.Section, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.FormLayout, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.TextField, {
            label: "Handling fee / markup",
            type: "text",
            maxLength: 5
            // pattern='[0-9+.?(0-9){2}?]+%?$'
            ,
            helpText: "Amount excluding tax. Enter an amount e.g 3.75, or a percentage, e.g, 5%. Leave blank to disable.",
            value: quoteSettingsState.handling_fee,
            onChange: function onChange(e) {
              var re = /^-?\d*\.?\d{0,6}$/;
              var isValid = e.match(re) !== null;
              if (isValid || e[e.length - 1] === '%') handleStateChange(e, 'handling_fee');
            }
          })
        })
      })
    })]
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (HandlingUnit);

/***/ }),

/***/ "./resources/js/src/components/HazardousMaterial.js":
/*!**********************************************************!*\
  !*** ./resources/js/src/components/HazardousMaterial.js ***!
  \**********************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Layout/Layout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Card/Card.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Checkbox/Checkbox.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _utils_helper__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../utils/helper */ "./resources/js/src/utils/helper.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");





var HazardousMaterial = function HazardousMaterial(_ref) {
  var state = _ref.state,
    handleChange = _ref.handleChange;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Layout.AnnotatedSection, {
    title: "Hazardous material settings",
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Card.Section, {
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Checkbox, {
          label: "Only quote ground service for hazardous materials shipments",
          checked: state.only_quote_ground_hazardous,
          onChange: function onChange(checked) {
            return handleChange(checked, 'only_quote_ground_hazardous');
          }
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.TextField, {
          label: "Ground hazardous material fee",
          type: "text",
          helpText: "Enter an amount, e.g 20. or Leave blank to disable.",
          value: state.ground_hazardous_material_fee,
          onChange: function onChange(val) {
            if ((0,_utils_helper__WEBPACK_IMPORTED_MODULE_1__.nonNegaiveValue)(val)) handleChange(val, 'ground_hazardous_material_fee');
          }
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.TextField, {
          label: "Air hazardous material fee",
          helpText: "Enter an amount, e.g 20. or Leave blank to disable.",
          value: state.air_hazardous_material_fee,
          onChange: function onChange(val) {
            if ((0,_utils_helper__WEBPACK_IMPORTED_MODULE_1__.nonNegaiveValue)(val)) handleChange(val, 'air_hazardous_material_fee');
          }
        })]
      })
    })
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (HazardousMaterial);

/***/ }),

/***/ "./resources/js/src/components/HoldAtTerminal.js":
/*!*******************************************************!*\
  !*** ./resources/js/src/components/HoldAtTerminal.js ***!
  \*******************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Layout/Layout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Card/Card.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Checkbox/Checkbox.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");



var HoldAtTerminal = function HoldAtTerminal(_ref) {
  var state = _ref.state,
    handleChange = _ref.handleChange;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_1__.Layout.AnnotatedSection, {
    title: "Hold at terminal",
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_2__.Card.Section, {
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Checkbox, {
          label: "Offer hold at terminal as an option",
          checked: state.hold_at_terminal,
          onChange: function onChange(checked) {
            return handleChange(checked, 'hold_at_terminal');
          }
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.TextField, {
          helpText: "Adjust the price of the Hold At Terminal option. Enter an amount, e.g. 3.75, or a percentage, e.g. 5%. Leave blank to use the price returned by the carrier. ",
          maxLength: 7,
          pattern: "[0-9+.?(0-9){4}?]+%?$",
          value: state.hold_at_terminal_price,
          onChange: function onChange(e) {
            if (!isNaN(e) || e[e.length - 1] === '%') handleChange(e, 'hold_at_terminal_price');
          }
        })]
      })
    })
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (HoldAtTerminal);

/***/ }),

/***/ "./resources/js/src/components/LiftGate.js":
/*!*************************************************!*\
  !*** ./resources/js/src/components/LiftGate.js ***!
  \*************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Layout/Layout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Card/Card.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Checkbox/Checkbox.js");
/* harmony import */ var _Constants_descriptions__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../Constants/descriptions */ "./resources/js/src/Constants/descriptions.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");






var LiftGate = function LiftGate(_ref) {
  var handleChange = _ref.handleChange,
    state = _ref.state;
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_0__.useSelector)(function (state) {
      return state.app;
    }),
    radSettings = _useSelector.radSettings;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Layout.AnnotatedSection, {
    title: "Lift gate settings",
    description: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.Fragment, {
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("p", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("b", {
          children: "Always include lift gate delivery"
        }), " -", ' ', _Constants_descriptions__WEBPACK_IMPORTED_MODULE_1__["default"].quote_lift_gate]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("p", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("b", {
          children: "Always quote lift gate as an option"
        }), " -", ' ', _Constants_descriptions__WEBPACK_IMPORTED_MODULE_1__["default"].offer_lift_gate]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("p", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("b", {
          children: "Always include lift gate delivery when a residential address is detected"
        }), ' ', "- ", _Constants_descriptions__WEBPACK_IMPORTED_MODULE_1__["default"].include_lift_gate_delivery]
      })]
    }),
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Card.Section, {
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.FormLayout, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Checkbox, {
          label: "Always quote lift gate delivery",
          checked: state.always_quote_lift_gate_delivery,
          onChange: function onChange(e) {
            handleChange(e, 'always_quote_lift_gate_delivery');
            handleChange(false, 'offer_lift_gate_delivery');
            handleChange(false, 'auto_detected_residential_addresses_Lfg');
          }
        })
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.FormLayout, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Checkbox, {
          label: "Offer lift gate delivery as an option",
          checked: state.offer_lift_gate_delivery,
          onChange: function onChange(e) {
            handleChange(e, 'offer_lift_gate_delivery');
            handleChange(false, 'always_quote_lift_gate_delivery');
          }
        })
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.FormLayout, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Checkbox, {
          label: "Always include lift gate delivery when a residential address is detected",
          name: "auto_detected_residential_addresses_Lfg",
          checked: state.auto_detected_residential_addresses_Lfg,
          disabled: !radSettings.residential_delivery_auto_detect,
          onChange: function onChange(e) {
            handleChange(e, 'auto_detected_residential_addresses_Lfg');
            handleChange(false, 'always_quote_lift_gate_delivery');
          },
          error: !radSettings.residential_delivery_auto_detect ? 'This option is only available when auto detect residential address settings is enabled.' : false
        })
      })]
    })
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (LiftGate);

/***/ }),

/***/ "./resources/js/src/components/QuoteDetails.js":
/*!*****************************************************!*\
  !*** ./resources/js/src/components/QuoteDetails.js ***!
  \*****************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Layout/Layout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Card/Card.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/RadioButton/RadioButton.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }




var QuoteDetails = function QuoteDetails(_ref) {
  var quoteSettingsState = _ref.quoteSettingsState,
    setQuoteSettingsState = _ref.setQuoteSettingsState;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_1__.Layout.AnnotatedSection, {
      title: "Quote details",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_2__.Card.Section, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.FormLayout, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.RadioButton, {
            label: "Write the quote details to the additional details widget",
            checked: quoteSettingsState.quote_details === 1,
            onChange: function onChange() {
              setQuoteSettingsState(_objectSpread(_objectSpread({}, quoteSettingsState), {}, {
                quote_details: 1
              }));
            }
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.RadioButton, {
            label: "Write the quote details to the More Actions > Shipping Quote Details page",
            checked: quoteSettingsState.quote_details === 2,
            onChange: function onChange() {
              setQuoteSettingsState(_objectSpread(_objectSpread({}, quoteSettingsState), {}, {
                quote_details: 2
              }));
            }
          })]
        })
      })
    })
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (QuoteDetails);

/***/ }),

/***/ "./resources/js/src/components/QuoteSettings.js":
/*!******************************************************!*\
  !*** ./resources/js/src/components/QuoteSettings.js ***!
  \******************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Form/Form.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Loading/Loading.js");
/* harmony import */ var _components_PageSkeleton__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../components/PageSkeleton */ "./resources/js/src/components/PageSkeleton.js");
/* harmony import */ var _components_RatingMethod__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../components/RatingMethod */ "./resources/js/src/components/RatingMethod.js");
/* harmony import */ var _components_HandlingUnit__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../components/HandlingUnit */ "./resources/js/src/components/HandlingUnit.js");
/* harmony import */ var _components_QuoteDetails__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../components/QuoteDetails */ "./resources/js/src/components/QuoteDetails.js");
/* harmony import */ var _components_Discount__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../components/Discount */ "./resources/js/src/components/Discount.js");
/* harmony import */ var _Constants_constants__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../Constants/constants */ "./resources/js/src/Constants/constants.js");
/* harmony import */ var _Constants_descriptions__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../Constants/descriptions */ "./resources/js/src/Constants/descriptions.js");
/* harmony import */ var _Constants_states__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ../Constants/states */ "./resources/js/src/Constants/states.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _Actions_Providers__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! ../Actions/Providers */ "./resources/js/src/Actions/Providers.js");
/* harmony import */ var _Hooks_useLoadComponent__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! ../Hooks/useLoadComponent */ "./resources/js/src/Hooks/useLoadComponent.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function _toConsumableArray(arr) { return _arrayWithoutHoles(arr) || _iterableToArray(arr) || _unsupportedIterableToArray(arr) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(iter) { if (typeof Symbol !== "undefined" && iter[Symbol.iterator] != null || iter["@@iterator"] != null) return Array.from(iter); }
function _arrayWithoutHoles(arr) { if (Array.isArray(arr)) return _arrayLikeToArray(arr); }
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

















function Settings(props) {
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(_Constants_states__WEBPACK_IMPORTED_MODULE_9__["default"].quote_settings),
    _useState2 = _slicedToArray(_useState, 2),
    quoteSettingsState = _useState2[0],
    setQuoteSettingsState = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(_Constants_descriptions__WEBPACK_IMPORTED_MODULE_8__["default"].rating_method1),
    _useState4 = _slicedToArray(_useState3, 2),
    ratingText = _useState4[0],
    setRatingText = _useState4[1];
  var loadComponent = (0,_Hooks_useLoadComponent__WEBPACK_IMPORTED_MODULE_12__["default"])();
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useDispatch)();
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    shopOrigin = _useSelector.shopOrigin,
    installedProviders = _useSelector.installedProviders,
    quoteSettings = _useSelector.quoteSettings,
    alertMessageType = _useSelector.alertMessageType;
  var toggleRatingText = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (method) {
    if (method === '1') setRatingText(_Constants_descriptions__WEBPACK_IMPORTED_MODULE_8__["default"].rating_method1);else if (method === '2') setRatingText(_Constants_descriptions__WEBPACK_IMPORTED_MODULE_8__["default"].rating_method2);else if (method === '3') setRatingText(_Constants_descriptions__WEBPACK_IMPORTED_MODULE_8__["default"].rating_method3);
  }, []);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (quoteSettings) {
      var settings = [_Constants_constants__WEBPACK_IMPORTED_MODULE_7__["default"].FEDEX_SLUG].includes(props.slug) ? {
        fedex_select_all: quoteSettings.fedex_freight_economy === true && quoteSettings.fedex_freight_priority === true || false
      } : {};
      setQuoteSettingsState(function (prevState) {
        return _objectSpread(_objectSpread(_objectSpread({}, prevState), quoteSettings), settings);
      });
      toggleRatingText(quoteSettings.rating_method);
    }
  }, [dispatch, shopOrigin, quoteSettings, toggleRatingText, props.slug]);
  var handleStateChange = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (val, name) {
    setQuoteSettingsState(function (prevState) {
      return _objectSpread(_objectSpread({}, prevState), {}, _defineProperty({}, name, val));
    });
  }, []);
  var allServicesCheck = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    if (quoteSettingsState.services) {
      var services = Object.keys(quoteSettingsState === null || quoteSettingsState === void 0 ? void 0 : quoteSettingsState.services);
      var servicesCheck = [];
      for (var _i2 = 0, _services = services; _i2 < _services.length; _i2++) {
        var _servicesCheck, _quoteSettingsState$s;
        var s = _services[_i2];
        (_servicesCheck = servicesCheck).push.apply(_servicesCheck, _toConsumableArray(Object.values(quoteSettingsState === null || quoteSettingsState === void 0 ? void 0 : (_quoteSettingsState$s = quoteSettingsState.services) === null || _quoteSettingsState$s === void 0 ? void 0 : _quoteSettingsState$s[s])));
      }
      servicesCheck = servicesCheck.some(function (s) {
        return s;
      });
      if (!servicesCheck) {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_10__.dispatchAlert)(true, 'Please select at least one service option.', 'error'));
        return false;
      }
    }
    return true;
  }, [dispatch, quoteSettingsState]);
  var fedexServicesCheck = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    if (props.slug === _Constants_constants__WEBPACK_IMPORTED_MODULE_7__["default"].FEDEX_SLUG && !quoteSettingsState.fedex_freight_economy && !quoteSettingsState.fedex_freight_priority) {
      dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_10__.dispatchAlert)(true, 'Select at least one quote service option.', 'error'));
      setTimeout(function () {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_10__.dispatchAlert)(false, 'Select at least one quote service option.', 'error'));
      }, 2000);
      return false;
    }
    return true;
  }, [dispatch, props.slug, quoteSettingsState.fedex_freight_economy, quoteSettingsState.fedex_freight_priority]);
  var saveQuoteSettings = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    var _installedProviders$f = installedProviders.find(function (ip) {
        return ip.uuid === props.id;
      }),
      uuid = _installedProviders$f.uuid,
      route = _installedProviders$f.route,
      q_uuid = _installedProviders$f.q_uuid;
    var settings = _objectSpread(_objectSpread(_objectSpread({}, _Constants_states__WEBPACK_IMPORTED_MODULE_9__["default"].quote_settings), quoteSettingsState), {}, {
      show_delivery_estimate: quoteSettingsState.rating_method === '3' && props.slug !== _Constants_constants__WEBPACK_IMPORTED_MODULE_7__["default"].TQL_SLUG ? false : quoteSettingsState.show_delivery_estimate,
      store_url: shopOrigin,
      installed_provider_id: uuid,
      q_uuid: q_uuid
    });
    dispatch((0,_Actions_Providers__WEBPACK_IMPORTED_MODULE_11__.saveProviderQuoteSettings)(settings, route));
  }, [dispatch, installedProviders, props.id, props.slug, quoteSettingsState, shopOrigin]);
  var handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    if (!allServicesCheck()) return;
    if (!fedexServicesCheck()) return;
    saveQuoteSettings();
  }, [allServicesCheck, fedexServicesCheck, saveQuoteSettings]);
  return quoteSettings ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_13__.jsx)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_13__.Fragment, {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_13__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Form, {
      onSubmit: handleSubmit,
      preventDefault: true,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_13__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_15__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_13__.jsx)(_components_RatingMethod__WEBPACK_IMPORTED_MODULE_3__["default"], {
          slug: props.slug,
          quoteSettingsState: quoteSettingsState,
          setQuoteSettingsState: setQuoteSettingsState,
          ratingText: ratingText,
          toggleRatingText: toggleRatingText,
          handleStateChange: handleStateChange
        }), loadComponent(props.slug, quoteSettingsState, setQuoteSettingsState, handleStateChange), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_13__.jsx)(_components_HandlingUnit__WEBPACK_IMPORTED_MODULE_4__["default"], {
          quoteSettingsState: quoteSettingsState,
          handleStateChange: handleStateChange,
          slug: props.slug
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_13__.jsx)(_components_Discount__WEBPACK_IMPORTED_MODULE_6__["default"], {
          slug: props.slug,
          quoteSettingsState: quoteSettingsState,
          setQuoteSettingsState: setQuoteSettingsState
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_13__.jsx)(_components_QuoteDetails__WEBPACK_IMPORTED_MODULE_5__["default"], {
          quoteSettingsState: quoteSettingsState,
          setQuoteSettingsState: setQuoteSettingsState
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_13__.jsx)("div", {
          style: {
            textAlign: 'right',
            marginTop: '25px'
          },
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_13__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_16__.Button, {
            primary: true,
            size: "large",
            loading: alertMessageType === 'loading',
            submit: true,
            children: "Save Settings"
          })
        })]
      })
    })
  }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_13__.jsx)(_components_PageSkeleton__WEBPACK_IMPORTED_MODULE_2__["default"], {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_13__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_17__.Loading, {})
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(Settings));

/***/ }),

/***/ "./resources/js/src/components/RatingMethod.js":
/*!*****************************************************!*\
  !*** ./resources/js/src/components/RatingMethod.js ***!
  \*****************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Layout/Layout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Card/Card.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Select/Select.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _Constants_constants__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../Constants/constants */ "./resources/js/src/Constants/constants.js");
/* harmony import */ var _Constants_descriptions__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../Constants/descriptions */ "./resources/js/src/Constants/descriptions.js");
/* harmony import */ var _installed_providers_TQL_ServicesLevel__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./installed_providers/TQL/ServicesLevel */ "./resources/js/src/components/installed_providers/TQL/ServicesLevel.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }







var RatingMethod = function RatingMethod(_ref) {
  var slug = _ref.slug,
    quoteSettingsState = _ref.quoteSettingsState,
    setQuoteSettingsState = _ref.setQuoteSettingsState,
    ratingText = _ref.ratingText,
    toggleRatingText = _ref.toggleRatingText,
    handleStateChange = _ref.handleStateChange;
  var options = [{
    label: 'Cheapest',
    value: '1'
  }, {
    label: 'Cheapest Options',
    value: '2'
  }, {
    label: 'Average Rate',
    value: '3'
  }];
  return ![_Constants_constants__WEBPACK_IMPORTED_MODULE_0__["default"].FEDEX_SLUG, _Constants_constants__WEBPACK_IMPORTED_MODULE_0__["default"].FEDEX_SMALL, _Constants_constants__WEBPACK_IMPORTED_MODULE_0__["default"].USPS_SLUG, _Constants_constants__WEBPACK_IMPORTED_MODULE_0__["default"].TRINET_SLUG, _Constants_constants__WEBPACK_IMPORTED_MODULE_0__["default"].UPSSMALL_SLUG, _Constants_constants__WEBPACK_IMPORTED_MODULE_0__["default"].USPSSMALL_SLUG].includes(slug) && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.Fragment, {
    children: slug === _Constants_constants__WEBPACK_IMPORTED_MODULE_0__["default"].TQL_SLUG ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_installed_providers_TQL_ServicesLevel__WEBPACK_IMPORTED_MODULE_2__["default"], {
      state: quoteSettingsState,
      setQuoteSettingsState: setQuoteSettingsState,
      handleStateChange: handleStateChange,
      quoteSettingsState: quoteSettingsState
    }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Layout.AnnotatedSection, {
      title: "General",
      description: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.Fragment, {
        children: [[_Constants_constants__WEBPACK_IMPORTED_MODULE_0__["default"].GC_SLUG, _Constants_constants__WEBPACK_IMPORTED_MODULE_0__["default"].FREIGHTQUOTE_SLUG, _Constants_constants__WEBPACK_IMPORTED_MODULE_0__["default"].REDHAWK_SLUG, _Constants_constants__WEBPACK_IMPORTED_MODULE_0__["default"].ECHO_SLUG].includes(slug) && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("p", {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("b", {
            children: "Rating method"
          }), " - ", ratingText]
        }), [2, 3].includes(+quoteSettingsState.rating_method) && slug === _Constants_constants__WEBPACK_IMPORTED_MODULE_0__["default"].GC_SLUG && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("p", {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("b", {
            children: "Number of options"
          }), " -", ' ', _Constants_descriptions__WEBPACK_IMPORTED_MODULE_1__["default"].number_of_options]
        }), (!quoteSettingsState.rating_method || [1, 3].includes(+quoteSettingsState.rating_method)) && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("p", {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("b", {
            children: "Label as"
          }), " - ", _Constants_descriptions__WEBPACK_IMPORTED_MODULE_1__["default"].label_as]
        })]
      }),
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.Card.Section, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.FormLayout, {
          children: [[_Constants_constants__WEBPACK_IMPORTED_MODULE_0__["default"].GC_SLUG, _Constants_constants__WEBPACK_IMPORTED_MODULE_0__["default"].FREIGHTQUOTE_SLUG, _Constants_constants__WEBPACK_IMPORTED_MODULE_0__["default"].REDHAWK_SLUG, _Constants_constants__WEBPACK_IMPORTED_MODULE_0__["default"].ECHO_SLUG].includes(slug) && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.Fragment, {
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Select, {
              label: "Rating method",
              options: options,
              value: quoteSettingsState.rating_method,
              onChange: function onChange(option) {
                setQuoteSettingsState(function (prevState) {
                  return _objectSpread(_objectSpread({}, prevState), {}, {
                    rating_method: option
                  });
                });
                toggleRatingText(option);
              }
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("br", {}), [2, 3].includes(+quoteSettingsState.rating_method) && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Select, {
              label: "Number of options",
              options: Array.from({
                length: 10
              }, function (_, i) {
                return (i + 1).toString();
              }),
              value: quoteSettingsState.number_of_options,
              onChange: function onChange(option) {
                return setQuoteSettingsState(_objectSpread(_objectSpread({}, quoteSettingsState), {}, {
                  number_of_options: option
                }));
              }
            })]
          }), quoteSettingsState.rating_method !== '2' && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.TextField, {
            label: "Label as",
            value: quoteSettingsState.label_as,
            onChange: function onChange(e) {
              return handleStateChange(e, 'label_as');
            },
            type: "text"
          })]
        })
      })
    })
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (RatingMethod);

/***/ }),

/***/ "./resources/js/src/components/RendorProvider.js":
/*!*******************************************************!*\
  !*** ./resources/js/src/components/RendorProvider.js ***!
  \*******************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _Actions_Carrriers__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../Actions/Carrriers */ "./resources/js/src/Actions/Carrriers.js");
/* harmony import */ var _Actions_Providers__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../Actions/Providers */ "./resources/js/src/Actions/Providers.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var react_router_dom__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! react-router-dom */ "./node_modules/react-router/esm/react-router.js");
/* harmony import */ var _tabs_layout_tabs__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../tabs_layout/tabs */ "./resources/js/src/tabs_layout/tabs.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
function _iterableToArrayLimit(arr, i) { var _i = null == arr ? null : "undefined" != typeof Symbol && arr[Symbol.iterator] || arr["@@iterator"]; if (null != _i) { var _s, _e, _x, _r, _arr = [], _n = !0, _d = !1; try { if (_x = (_i = _i.call(arr)).next, 0 === i) { if (Object(_i) !== _i) return; _n = !1; } else for (; !(_n = (_s = _x.call(_i)).done) && (_arr.push(_s.value), _arr.length !== i); _n = !0) { ; } } catch (err) { _d = !0, _e = err; } finally { try { if (!_n && null != _i["return"] && (_r = _i["return"](), Object(_r) !== _r)) return; } finally { if (_d) throw _e; } } return _arr; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }







function FedEx() {
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_2__.useState)(0),
    _useState2 = _slicedToArray(_useState, 2),
    pvdId = _useState2[0],
    setPvdId = _useState2[1];
  var _useParams = (0,react_router_dom__WEBPACK_IMPORTED_MODULE_6__.useParams)(),
    slug = _useParams.slug,
    id = _useParams.id;
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_3__.useDispatch)();
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_3__.useSelector)(function (state) {
      return state.app;
    }),
    shopOrigin = _useSelector.shopOrigin,
    installedProviders = _useSelector.installedProviders;
  (0,react__WEBPACK_IMPORTED_MODULE_2__.useEffect)(function () {
    if (pvdId !== id) {
      var _installedProviders$f = installedProviders.find(function (ip) {
          return ip.uuid === id;
        }),
        route = _installedProviders$f.route,
        uuid = _installedProviders$f.uuid;
      dispatch((0,_Actions_Providers__WEBPACK_IMPORTED_MODULE_1__.getProviderQuoteSettings)(uuid, route, shopOrigin));
      dispatch((0,_Actions_Carrriers__WEBPACK_IMPORTED_MODULE_0__.getProviderCarriers)(shopOrigin, id));
      setPvdId(id);
    }
  }, [dispatch, id, installedProviders, pvdId, shopOrigin]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(react__WEBPACK_IMPORTED_MODULE_2__.Fragment, {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_tabs_layout_tabs__WEBPACK_IMPORTED_MODULE_4__["default"], {
      slug: slug,
      id: id
    })
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_2__.memo)(FedEx));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/CDN/QuoteSettings.js":
/*!******************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/CDN/QuoteSettings.js ***!
  \******************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _components_LiftGate__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./../../../components//LiftGate */ "./resources/js/src/components/LiftGate.js");
/* harmony import */ var _components_DeliveryEstimateOptions__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./../../../components//DeliveryEstimateOptions */ "./resources/js/src/components/DeliveryEstimateOptions.js");
/* harmony import */ var _components_CutOffTime__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./../../../components//CutOffTime */ "./resources/js/src/components/CutOffTime.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }






function Settings(props) {
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_DeliveryEstimateOptions__WEBPACK_IMPORTED_MODULE_2__["default"], _objectSpread({}, props)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_CutOffTime__WEBPACK_IMPORTED_MODULE_3__["default"], _objectSpread({}, props)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_LiftGate__WEBPACK_IMPORTED_MODULE_1__["default"], _objectSpread({}, props))]
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(Settings));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/DayLight/QuoteSettings.js":
/*!***********************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/DayLight/QuoteSettings.js ***!
  \***********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _components_LiftGate__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./../../../components//LiftGate */ "./resources/js/src/components/LiftGate.js");
/* harmony import */ var _components_DeliveryEstimateOptions__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./../../../components//DeliveryEstimateOptions */ "./resources/js/src/components/DeliveryEstimateOptions.js");
/* harmony import */ var _components_CutOffTime__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./../../../components//CutOffTime */ "./resources/js/src/components/CutOffTime.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }






function Settings(props) {
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_DeliveryEstimateOptions__WEBPACK_IMPORTED_MODULE_2__["default"], _objectSpread({}, props)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_CutOffTime__WEBPACK_IMPORTED_MODULE_3__["default"], _objectSpread({}, props)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_LiftGate__WEBPACK_IMPORTED_MODULE_1__["default"], _objectSpread({}, props))]
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(Settings));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/EchoLogistics/QuoteSettings.js":
/*!****************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/EchoLogistics/QuoteSettings.js ***!
  \****************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _components_LiftGate__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./../../../components//LiftGate */ "./resources/js/src/components/LiftGate.js");
/* harmony import */ var _components_DeliveryEstimateOptions__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./../../../components//DeliveryEstimateOptions */ "./resources/js/src/components/DeliveryEstimateOptions.js");
/* harmony import */ var _components_CutOffTime__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./../../../components//CutOffTime */ "./resources/js/src/components/CutOffTime.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }






function Settings(props) {
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_DeliveryEstimateOptions__WEBPACK_IMPORTED_MODULE_2__["default"], _objectSpread({}, props)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_CutOffTime__WEBPACK_IMPORTED_MODULE_3__["default"], _objectSpread({}, props)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_LiftGate__WEBPACK_IMPORTED_MODULE_1__["default"], _objectSpread({}, props))]
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(Settings));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/Estes/QuoteSettings.js":
/*!********************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/Estes/QuoteSettings.js ***!
  \********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _components_DeliveryEstimateOptions__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./../../../components//DeliveryEstimateOptions */ "./resources/js/src/components/DeliveryEstimateOptions.js");
/* harmony import */ var _components_CutOffTime__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./../../../components//CutOffTime */ "./resources/js/src/components/CutOffTime.js");
/* harmony import */ var _components_HoldAtTerminal__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./../../../components//HoldAtTerminal */ "./resources/js/src/components/HoldAtTerminal.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }






var estesSettings = {
  hold_at_terminal: false,
  hold_at_terminal_price: ''
};
var QuoteSettings = function QuoteSettings(props) {
  var state = props.state,
    setQuoteSettingsState = props.setQuoteSettingsState,
    handleChange = props.handleChange;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    setQuoteSettingsState(function (prevState) {
      return _objectSpread(_objectSpread({}, estesSettings), prevState);
    });
  }, [setQuoteSettingsState]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_DeliveryEstimateOptions__WEBPACK_IMPORTED_MODULE_1__["default"], _objectSpread({}, props)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_CutOffTime__WEBPACK_IMPORTED_MODULE_2__["default"], _objectSpread({}, props)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_HoldAtTerminal__WEBPACK_IMPORTED_MODULE_3__["default"], {
      state: state,
      handleChange: handleChange
    })]
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (QuoteSettings);

/***/ }),

/***/ "./resources/js/src/components/installed_providers/Fedex/QuoteSettings.js":
/*!********************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/Fedex/QuoteSettings.js ***!
  \********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Checkbox/Checkbox.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Layout/Layout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Card/Card.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/RadioButton/RadioButton.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Stack/Stack.js");
/* harmony import */ var _components_LiftGate__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./../../../components/LiftGate */ "./resources/js/src/components/LiftGate.js");
/* harmony import */ var _components_HoldAtTerminal__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./../../../components/HoldAtTerminal */ "./resources/js/src/components/HoldAtTerminal.js");
/* harmony import */ var _Constants_descriptions__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../Constants/descriptions */ "./resources/js/src/Constants/descriptions.js");
/* harmony import */ var _utils_helper__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../../utils/helper */ "./resources/js/src/utils/helper.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }









var fedexSettings = {
  fedex_select_all: false,
  fedex_freight_economy: false,
  economy_label: '',
  fedex_freight_priority: false,
  priority_label: '',
  delivery_estimate_options: 1,
  order_cut_off_time: '',
  all_week_days_select: true,
  week_days: [1, 2, 3, 4, 5],
  fulfillment_offset_days: '',
  hold_at_terminal: false,
  hold_at_terminal_price: '',
  account_discount: 1,
  incentive_discount_percentage: ''
};
function Settings(_ref) {
  var state = _ref.state,
    setQuoteSettingsState = _ref.setQuoteSettingsState,
    handleChange = _ref.handleChange;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    setQuoteSettingsState(function (prevState) {
      return _objectSpread(_objectSpread({}, fedexSettings), prevState);
    });
  }, [setQuoteSettingsState]);
  var selectAllQuoteOptions = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (checked) {
    handleChange(checked, 'fedex_select_all');
    if (checked) {
      handleChange(true, 'fedex_freight_economy');
      handleChange(true, 'fedex_freight_priority');
    } else {
      handleChange(false, 'fedex_freight_economy');
      handleChange(false, 'fedex_freight_priority');
    }
  }, [handleChange]);
  var toggleOptions = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (checked, field) {
    if (checked && state[field] === true) {
      handleChange(checked, 'fedex_select_all');
    } else {
      handleChange(false, 'fedex_select_all');
    }
  }, [handleChange, state]);
  var weekDaysMarkup = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    return ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(function (day, i) {
      return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Checkbox, {
        label: day,
        checked: state.week_days && (state === null || state === void 0 ? void 0 : state.week_days.includes(i + 1)) || false,
        onChange: function onChange(checked) {
          var wd = state === null || state === void 0 ? void 0 : state.week_days;
          var dayIndex = wd.indexOf(i + 1);
          if (dayIndex < 0 && checked) {
            wd.push(i + 1);
          }
          if (dayIndex >= 0 && !checked) {
            wd.splice(dayIndex, 1);
          }
          setQuoteSettingsState(function (prevState) {
            return _objectSpread(_objectSpread({}, prevState), {}, {
              week_days: wd.sort(),
              all_week_days_select: (wd === null || wd === void 0 ? void 0 : wd.length) === 5 ? true : false
            });
          });
        }
      });
    });
  }, [setQuoteSettingsState, state.week_days]);
  var selectAllWeekDays = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (checked) {
    handleChange(checked, 'all_week_days_select');
    setQuoteSettingsState(function (prevState) {
      return _objectSpread(_objectSpread({}, prevState), {}, {
        week_days: checked ? [1, 2, 3, 4, 5] : []
      });
    });
  }, [handleChange, setQuoteSettingsState]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Layout.AnnotatedSection, {
      title: "Quote service options",
      description: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("p", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("b", {
          children: "Label as - "
        }), _Constants_descriptions__WEBPACK_IMPORTED_MODULE_3__["default"].label_as]
      }),
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Card.Section, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Checkbox, {
            label: "Select all",
            checked: state.fedex_select_all,
            onChange: function onChange(checked) {
              return selectAllQuoteOptions(checked);
            }
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Checkbox, {
            label: "FedEx freight economy",
            checked: state.fedex_freight_economy,
            onChange: function onChange(checked) {
              handleChange(checked, 'fedex_freight_economy');
              toggleOptions(checked, 'fedex_freight_priority');
            }
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
            style: {
              marginTop: '-12px',
              marginLeft: '2em'
            },
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
              label: "Label as",
              helpText: "What the user sees during checkout, e.g. \"Freight\". If left blank will default to \"FedEx Freight Economy\".",
              value: state.economy_label,
              onChange: function onChange(val) {
                return handleChange(val, 'economy_label');
              }
            })
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Checkbox, {
            label: "FedEx freight priority",
            checked: state.fedex_freight_priority,
            onChange: function onChange(checked) {
              handleChange(checked, 'fedex_freight_priority');
              toggleOptions(checked, 'fedex_freight_economy');
            }
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
            style: {
              marginTop: '-12px',
              marginLeft: '2em'
            },
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
              label: "Label as",
              helpText: "What the user sees during checkout, e.g. \"Freight\". If left blank will default to \"FedEx Freight Priority\".",
              value: state.priority_label,
              onChange: function onChange(val) {
                return handleChange(val, 'priority_label');
              }
            })
          })]
        })]
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Layout.AnnotatedSection, {
      title: "Delivery estimate options",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Card.Section, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.RadioButton, {
            label: "Don't display delivery estimates",
            name: "delivery_estimate_options",
            id: 1,
            checked: state.delivery_estimate_options === 1,
            onChange: function onChange(checked, val) {
              return handleChange(val, 'delivery_estimate_options');
            }
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.RadioButton, {
            label: "Display estimated number of days",
            name: "delivery_estimate_options",
            id: 2,
            checked: state.delivery_estimate_options === 2,
            onChange: function onChange(checked, val) {
              return handleChange(val, 'delivery_estimate_options');
            }
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.RadioButton, {
            label: "Display estimated delivery date",
            name: "delivery_estimate_options",
            id: 3,
            checked: state.delivery_estimate_options === 3,
            onChange: function onChange(checked, val) {
              return handleChange(val, 'delivery_estimate_options');
            }
          })
        })]
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Layout.AnnotatedSection, {
      title: "Cut off time & ship date offset",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Card.Section, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "Order cut off time",
            type: "time",
            helpText: "Enter the cut off time (e.g. 2:00) for orders. Orders placed after this time will be quoted as shipping the next business day.",
            value: state.order_cut_off_time,
            onChange: function onChange(val) {
              return handleChange(val, 'order_cut_off_time');
            }
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "Fulfillment offset days",
            type: "text",
            helpText: "The number of days the ship date needs to be moved to allow for the processing of the order.",
            placeholder: "Fulfillment Offset days e.g. 2",
            value: state.fulfillment_offset_days,
            min: 1,
            max: 8,
            onChange: function onChange(val) {
              if ((0,_utils_helper__WEBPACK_IMPORTED_MODULE_4__.nonNegaiveValue)(val)) handleChange(val, 'fulfillment_offset_days');
            }
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Stack, {
            vertical: true,
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Stack.Item, {
              children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("label", {
                className: "Polaris-Label__Text",
                children: "What days do you ship orders?"
              })
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Stack.Item, {
              children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Stack, {
                children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Checkbox, {
                  label: "Select all",
                  checked: state.all_week_days_select,
                  onChange: function onChange(checked) {
                    return selectAllWeekDays(checked);
                  }
                }), weekDaysMarkup()]
              })
            })]
          })]
        })]
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_components_LiftGate__WEBPACK_IMPORTED_MODULE_1__["default"], {
      state: state,
      handleChange: handleChange
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_components_HoldAtTerminal__WEBPACK_IMPORTED_MODULE_2__["default"], {
      state: state,
      handleChange: handleChange
    })]
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(Settings));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/FedexSmall/QuoteSettings.js":
/*!*************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/FedexSmall/QuoteSettings.js ***!
  \*************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__),
/* harmony export */   "markups": () => (/* binding */ markups)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Checkbox/Checkbox.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Card/Card.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Stack/Stack.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextContainer/TextContainer.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Layout/Layout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/RadioButton/RadioButton.js");
/* harmony import */ var react_animate_height__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react-animate-height */ "./node_modules/react-animate-height/lib/AnimateHeight.js");
/* harmony import */ var _Services_DomesticServices__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./Services/DomesticServices */ "./resources/js/src/components/installed_providers/FedexSmall/Services/DomesticServices.js");
/* harmony import */ var _Services_InternationalServices__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./Services/InternationalServices */ "./resources/js/src/components/installed_providers/FedexSmall/Services/InternationalServices.js");
/* harmony import */ var _Services_OneRateServices__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./Services/OneRateServices */ "./resources/js/src/components/installed_providers/FedexSmall/Services/OneRateServices.js");
/* harmony import */ var _utils_helper__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../../utils/helper */ "./resources/js/src/utils/helper.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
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











var markups = {
  GROUND_HOME_DELIVERY_mark: '',
  HOME_DELIVERY_DATE_CERTAIN_mark: '',
  HOME_DELIVERY_EVENING_mark: '',
  HOME_DELIVERY_APPOINTMENT_mark: '',
  FEDEX_GROUND_mark: '',
  FEDEX_EXPRESS_SAVER_mark: '',
  FEDEX_2_DAY_mark: '',
  FEDEX_2_DAY_AM_mark: '',
  STANDARD_OVERNIGHT_mark: '',
  PRIORITY_OVERNIGHT_mark: '',
  FIRST_OVERNIGHT_mark: '',
  SMART_POST_mark: '',
  INTERNATIONAL_DISTRIBUTION_FREIGHT_INT_mark: '',
  INTERNATIONAL_ECONOMY_INT_mark: '',
  INTERNATIONAL_ECONOMY_DISTRIBUTION_INT_mark: '',
  INTERNATIONAL_ECONOMY_FREIGHT_INT_mark: '',
  INTERNATIONAL_FIRST_INT_mark: '',
  INTERNATIONAL_PRIORITY_INT_mark: '',
  INTERNATIONAL_PRIORITY_DISTRIBUTION_INT_mark: '',
  INTERNATIONAL_PRIORITY_FREIGHT_INT_mark: '',
  PRIORITY_OVERNIGHT_INT_mark: '',
  STANDARD_OVERNIGHT_INT_mark: '',
  FEDEX_GROUND_INT_mark: ''
};
var initialSettings = {
  services: {
    domestic: {},
    one_rate: {},
    international: {}
  },
  markups: markups,
  international_service_description: '',
  delivery_estimate_options: 1,
  order_cut_off_time: '',
  fulfillment_offset_days: '',
  all_week_days_select: true,
  week_days: [1, 2, 3, 4, 5],
  number_of_transit_days: '',
  ground_transit_time_restriction: 1,
  only_quote_ground_hazardous: false,
  ground_hazardous_material_fee: '',
  air_hazardous_material_fee: '',
  handling_fee: '',
  negotiated_rates: 1
};
function Settings(_ref) {
  var state = _ref.state,
    setQuoteSettingsState = _ref.setQuoteSettingsState,
    handleChange = _ref.handleChange;
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState2 = _slicedToArray(_useState, 2),
    loadState = _useState2[0],
    setLoadState = _useState2[1];
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.boxSizes;
    }),
    boxSizeStatus = _useSelector.boxSizeStatus;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    setQuoteSettingsState(function (prevState) {
      return _objectSpread(_objectSpread({}, initialSettings), prevState);
    });
    setLoadState(true);
  }, [setQuoteSettingsState]);
  var weekDaysMarkup = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    return ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(function (day, i) {
      return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Checkbox, {
        label: day,
        checked: state.week_days && (state === null || state === void 0 ? void 0 : state.week_days.includes(i + 1)) || false,
        onChange: function onChange(checked) {
          var wd = state === null || state === void 0 ? void 0 : state.week_days;
          var dayIndex = wd.indexOf(i + 1);
          if (dayIndex < 0 && checked) {
            wd.push(i + 1);
          }
          if (dayIndex >= 0 && !checked) {
            wd.splice(dayIndex, 1);
          }
          setQuoteSettingsState(function (prevState) {
            return _objectSpread(_objectSpread({}, prevState), {}, {
              week_days: wd.sort(),
              all_week_days_select: (wd === null || wd === void 0 ? void 0 : wd.length) === 5 ? true : false
            });
          });
        }
      });
    });
  }, [setQuoteSettingsState, state.week_days]);
  var selectAllWeekDays = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (checked) {
    handleChange(checked, 'all_week_days_select');
    setQuoteSettingsState(function (prevState) {
      return _objectSpread(_objectSpread({}, prevState), {}, {
        week_days: checked ? [1, 2, 3, 4, 5] : []
      });
    });
  }, [handleChange, setQuoteSettingsState]);
  return loadState && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Card.Section, {
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Stack, {
          vertical: true,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(react_animate_height__WEBPACK_IMPORTED_MODULE_2__["default"], {
            height: !boxSizeStatus && state['one_rate_select_all'] ? 'auto' : 0,
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.TextContainer, {
              children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)("p", {
                style: {
                  backgroundColor: 'rgba(246, 246, 247, 1)',
                  padding: '10px'
                },
                children: "Standard Box size feature is required for the one rate services."
              })
            })
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)("h3", {
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)("b", {
              children: "FedEx Services"
            })
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)("p", {
            children: "The services selected will display in the cart if they are available for the origin and destination addresses, and if the Fedex Small Package Quotes API has been enabled for the corresponding shipping zone."
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Stack, {
          distribution: "equalSpacing",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_Services_DomesticServices__WEBPACK_IMPORTED_MODULE_3__["default"], {
            state: state,
            setQuoteSettingsState: setQuoteSettingsState
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_Services_OneRateServices__WEBPACK_IMPORTED_MODULE_5__["default"], {
            state: state,
            setQuoteSettingsState: setQuoteSettingsState,
            selectAll: "one_rate_select_all"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_Services_InternationalServices__WEBPACK_IMPORTED_MODULE_4__["default"], {
            state: state,
            setQuoteSettingsState: setQuoteSettingsState
          })]
        })]
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.Layout.AnnotatedSection, {
      title: " International service descriptions",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Card.Section, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.FormLayout, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.TextField, {
            helpText: "Define a message that will be appended to the international service descriptions.",
            value: state.international_service_description,
            onChange: function onChange(val) {
              return handleChange(val, 'international_service_description');
            }
          })
        })
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.Layout.AnnotatedSection, {
      title: "Delivery estimate options",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Card.Section, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.FormLayout, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_15__.RadioButton, {
            label: "Don't display delivery estimates",
            name: "delivery_estimate_options",
            id: 1,
            checked: (state === null || state === void 0 ? void 0 : state.delivery_estimate_options) === 1,
            onChange: function onChange(checked, val) {
              handleChange(val, 'delivery_estimate_options');
              handleChange('', 'order_cut_off_time');
              handleChange('', 'fulfillment_offset_days');
            }
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.FormLayout, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_15__.RadioButton, {
            label: "Display estimated number of days",
            name: "delivery_estimate_options",
            id: 2,
            checked: (state === null || state === void 0 ? void 0 : state.delivery_estimate_options) === 2,
            onChange: function onChange(checked, val) {
              return handleChange(val, 'delivery_estimate_options');
            }
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.FormLayout, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_15__.RadioButton, {
            label: "Display estimated delivery date",
            name: "delivery_estimate_options",
            id: 3,
            checked: (state === null || state === void 0 ? void 0 : state.delivery_estimate_options) === 3,
            onChange: function onChange(checked, val) {
              return handleChange(val, 'delivery_estimate_options');
            }
          })
        })]
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.Layout.AnnotatedSection, {
      title: "Cut off time & ship date offset",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Card.Section, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.FormLayout, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.TextField, {
            label: "Order cut off time",
            type: "time",
            helpText: "Enter the cut off time (e.g. 2:00) for orders. Orders placed after this time will be quoted as shipping the next business day.",
            value: state === null || state === void 0 ? void 0 : state.order_cut_off_time,
            onChange: function onChange(val) {
              return handleChange(val, 'order_cut_off_time');
            },
            disabled: (state === null || state === void 0 ? void 0 : state.delivery_estimate_options) === 1 || false
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.FormLayout, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.TextField, {
            label: "Fulfillment offset days",
            type: "text",
            helpText: "The number of days the ship date needs to be moved to allow for the processing of the order.",
            placeholder: "Fulfillment offset days, e.g. 2",
            value: state === null || state === void 0 ? void 0 : state.fulfillment_offset_days,
            min: 1,
            max: 8,
            onChange: function onChange(val) {
              if ((0,_utils_helper__WEBPACK_IMPORTED_MODULE_6__.nonNegaiveValue)(val)) handleChange(val, 'fulfillment_offset_days');
            },
            disabled: (state === null || state === void 0 ? void 0 : state.delivery_estimate_options) === 1 || false
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Stack, {
            vertical: true,
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Stack.Item, {
              children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)("label", {
                className: "Polaris-Label__Text",
                children: "What days do you ship orders?"
              })
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Stack.Item, {
              children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Stack, {
                children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Checkbox, {
                  label: "Select all",
                  checked: state.all_week_days_select,
                  onChange: function onChange(checked) {
                    return selectAllWeekDays(checked);
                  }
                }), weekDaysMarkup()]
              })
            })]
          })]
        })]
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.Layout.AnnotatedSection, {
      title: "Ground transit time restrictions",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Card.Section, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.FormLayout, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.TextField, {
            label: "Number of transit days",
            helpText: "Enter the number of transit days to restrict ground service to. Leave blank to disable this service.",
            value: state.number_of_transit_days,
            onChange: function onChange(val) {
              return handleChange(val, 'number_of_transit_days');
            }
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_15__.RadioButton, {
            label: "Restrict by the carrier's in transit days metric",
            checked: state.ground_transit_time_restriction === 1,
            onChange: function onChange(checked) {
              return handleChange(1, 'ground_transit_time_restriction');
            }
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_15__.RadioButton, {
            label: "Restrict by the calendar days in transit",
            checked: state.ground_transit_time_restriction === 2,
            onChange: function onChange(checked) {
              return handleChange(2, 'ground_transit_time_restriction');
            }
          })]
        })
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.Layout.AnnotatedSection, {
      title: "Hazardous material settings",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Card.Section, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.FormLayout, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Checkbox, {
            label: "Only quote ground service for hazardous materials shipments",
            checked: state.only_quote_ground_hazardous,
            onChange: function onChange(checked) {
              return handleChange(checked, 'only_quote_ground_hazardous');
            }
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.TextField, {
            label: "Ground hazardous material fee",
            helpText: "Enter an amount, e.g 20. or Leave blank to disable.",
            value: state.ground_hazardous_material_fee,
            onChange: function onChange(val) {
              return handleChange(val, 'ground_hazardous_material_fee');
            }
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.TextField, {
            label: "Air hazardous material fee",
            helpText: "Enter an amount, e.g 20. or Leave blank to disable.",
            value: state.air_hazardous_material_fee,
            onChange: function onChange(val) {
              return handleChange(val, 'air_hazardous_material_fee');
            }
          })]
        })
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.Layout.AnnotatedSection, {
      title: "Other settings",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Card.Section, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.FormLayout, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.TextField, {
            label: "Handling fee / markup",
            helpText: "Amount excluding tax. Enter an amount, e.g 3.75, or a percentage, e.g, 5%. Leave blank to disable.",
            type: "text",
            maxLength: 5,
            value: state.handling_fee,
            onChange: function onChange(val) {
              if ((0,_utils_helper__WEBPACK_IMPORTED_MODULE_6__.percentageValue)(val)) handleChange(val, 'handling_fee');
            }
          })
        })
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.Layout.AnnotatedSection, {
      title: "Negotiated rates",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Card.Section, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.FormLayout, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_15__.RadioButton, {
            label: "Show negotiated rates.",
            checked: state.negotiated_rates === 1,
            onChange: function onChange(val) {
              return handleChange(1, 'negotiated_rates');
            }
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_15__.RadioButton, {
            label: " Don't show negotiated rates.",
            checked: state.negotiated_rates === 2,
            onChange: function onChange(val) {
              return handleChange(2, 'negotiated_rates');
            }
          })]
        })
      })
    })]
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(Settings));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/FedexSmall/Services/DomesticServices.js":
/*!*************************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/FedexSmall/Services/DomesticServices.js ***!
  \*************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _Service__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./Service */ "./resources/js/src/components/installed_providers/FedexSmall/Services/Service.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");


var fedex = 'FedEx ',
  services = [{
    label: fedex + 'Home Delivery',
    index: 'GROUND_HOME_DELIVERY',
    markup: 'GROUND_HOME_DELIVERY_mark'
  }, {
    label: fedex + 'Date Certain Home Delivery',
    index: 'HOME_DELIVERY_DATE_CERTAIN',
    markup: 'HOME_DELIVERY_DATE_CERTAIN_mark'
  }, {
    label: fedex + 'Evening Home Delivery',
    index: 'HOME_DELIVERY_EVENING',
    markup: 'HOME_DELIVERY_EVENING_mark'
  }, {
    label: fedex + 'Appointment Home Delivery',
    index: 'HOME_DELIVERY_APPOINTMENT',
    markup: 'HOME_DELIVERY_APPOINTMENT_mark'
  }, {
    label: fedex + 'Ground',
    index: 'FEDEX_GROUND',
    markup: 'FEDEX_GROUND_mark'
  }, {
    label: fedex + 'Express Saver',
    index: 'FEDEX_EXPRESS_SAVER',
    markup: 'FEDEX_EXPRESS_SAVER_mark'
  }, {
    label: fedex + '2 Day',
    index: 'FEDEX_2_DAY',
    markup: 'FEDEX_2_DAY_mark'
  }, {
    label: fedex + '2 Day AM',
    index: 'FEDEX_2_DAY_AM',
    markup: 'FEDEX_2_DAY_AM_mark'
  }, {
    label: fedex + 'Standard Overnight',
    index: 'STANDARD_OVERNIGHT',
    markup: 'STANDARD_OVERNIGHT_mark'
  }, {
    label: fedex + 'Priority Overnight',
    index: 'PRIORITY_OVERNIGHT',
    markup: 'PRIORITY_OVERNIGHT_mark'
  }, {
    label: fedex + 'First Overnight',
    index: 'FIRST_OVERNIGHT',
    markup: 'FIRST_OVERNIGHT_mark'
  }, {
    label: fedex + 'SmartPost',
    index: 'SMART_POST',
    markup: 'SMART_POST_mark'
  }];
var DomesticServices = function DomesticServices(_ref) {
  var state = _ref.state,
    setQuoteSettingsState = _ref.setQuoteSettingsState;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_Service__WEBPACK_IMPORTED_MODULE_0__["default"], {
    state: state,
    setQuoteSettingsState: setQuoteSettingsState,
    service_type: "Domestic",
    services: services,
    selectAll: "domestic_select_all"
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (DomesticServices);

/***/ }),

/***/ "./resources/js/src/components/installed_providers/FedexSmall/Services/InternationalServices.js":
/*!******************************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/FedexSmall/Services/InternationalServices.js ***!
  \******************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _Service__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./Service */ "./resources/js/src/components/installed_providers/FedexSmall/Services/Service.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");


var fedex = 'FedEx ',
  services = [{
    label: fedex + 'International Distribution Freight',
    index: 'INTERNATIONAL_DISTRIBUTION_FREIGHT',
    markup: 'INTERNATIONAL_DISTRIBUTION_FREIGHT_INT_mark'
  }, {
    label: fedex + 'International Economy',
    index: 'INTERNATIONAL_ECONOMY',
    markup: 'INTERNATIONAL_ECONOMY_INT_mark'
  }, {
    label: fedex + 'International Economy Distribution',
    index: 'INTERNATIONAL_ECONOMY_DISTRIBUTION',
    markup: 'INTERNATIONAL_ECONOMY_DISTRIBUTION_INT_mark'
  }, {
    label: fedex + 'International Economy Freight',
    index: 'INTERNATIONAL_ECONOMY_FREIGHT',
    markup: 'INTERNATIONAL_ECONOMY_FREIGHT_INT_mark'
  }, {
    label: fedex + 'International First',
    index: 'INTERNATIONAL_FIRST',
    markup: 'INTERNATIONAL_FIRST_INT_mark'
  }, {
    label: fedex + 'International Priority',
    index: 'INTERNATIONAL_PRIORITY',
    markup: 'INTERNATIONAL_PRIORITY_INT_mark'
  }, {
    label: fedex + 'International Priority Distribution',
    index: 'INTERNATIONAL_PRIORITY_DISTRIBUTION',
    markup: 'INTERNATIONAL_PRIORITY_DISTRIBUTION_INT_mark'
  }, {
    label: fedex + 'International Priority Freight',
    index: 'INTERNATIONAL_PRIORITY_FREIGHT',
    markup: 'INTERNATIONAL_PRIORITY_FREIGHT_INT_mark'
  }, {
    label: fedex + 'Priority Overnight',
    index: 'PRIORITY_OVERNIGHT',
    markup: 'PRIORITY_OVERNIGHT_INT_mark'
  }, {
    label: fedex + 'Standard Overnight',
    index: 'STANDARD_OVERNIGHT',
    markup: 'STANDARD_OVERNIGHT_INT_mark'
  }, {
    label: fedex + 'International Ground',
    index: 'FEDEX_GROUND',
    markup: 'FEDEX_GROUND_INT_mark'
  }];
var InternationalServices = function InternationalServices(_ref) {
  var state = _ref.state,
    setQuoteSettingsState = _ref.setQuoteSettingsState;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_Service__WEBPACK_IMPORTED_MODULE_0__["default"], {
    state: state,
    setQuoteSettingsState: setQuoteSettingsState,
    selectAll: "international_select_all",
    service_type: "International",
    services: services
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (InternationalServices);

/***/ }),

/***/ "./resources/js/src/components/installed_providers/FedexSmall/Services/OneRateServices.js":
/*!************************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/FedexSmall/Services/OneRateServices.js ***!
  \************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Checkbox/Checkbox.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Stack/Stack.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _createForOfIteratorHelper(o, allowArrayLike) { var it = typeof Symbol !== "undefined" && o[Symbol.iterator] || o["@@iterator"]; if (!it) { if (Array.isArray(o) || (it = _unsupportedIterableToArray(o)) || allowArrayLike && o && typeof o.length === "number") { if (it) o = it; var i = 0; var F = function F() {}; return { s: F, n: function n() { if (i >= o.length) return { done: true }; return { done: false, value: o[i++] }; }, e: function e(_e) { throw _e; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var normalCompletion = true, didErr = false, err; return { s: function s() { it = it.call(o); }, n: function n() { var step = it.next(); normalCompletion = step.done; return step; }, e: function e(_e2) { didErr = true; err = _e2; }, f: function f() { try { if (!normalCompletion && it["return"] != null) it["return"](); } finally { if (didErr) throw err; } } }; }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }





var services = [{
  label: ''
}, {
  label: ''
}, {
  label: ''
}, {
  label: ''
}, {
  label: ''
}, {
  label: 'Fedex Express Saver',
  index: 'FEDEX_EXPRESS_SAVER'
}, {
  label: 'Fedex 2 Day',
  index: 'FEDEX_2_DAY'
}, {
  label: 'Fedex 2 Day AM',
  index: 'FEDEX_2_DAY_AM'
}, {
  label: 'Fedex Standard Overnight',
  index: 'STANDARD_OVERNIGHT'
}, {
  label: 'Fedex Priority Overnight',
  index: 'PRIORITY_OVERNIGHT'
}, {
  label: 'Fedex First Overnight',
  index: 'FIRST_OVERNIGHT'
}, {
  label: ''
}];
var OneRateServices = function OneRateServices(_ref) {
  var state = _ref.state,
    setQuoteSettingsState = _ref.setQuoteSettingsState,
    selectAll = _ref.selectAll;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    setQuoteSettingsState(function (prevState) {
      var initialState = {};
      var _iterator = _createForOfIteratorHelper(services),
        _step;
      try {
        for (_iterator.s(); !(_step = _iterator.n()).done;) {
          var s = _step.value;
          if (s.label.length) initialState[s.index] = false;
        }
      } catch (err) {
        _iterator.e(err);
      } finally {
        _iterator.f();
      }
      if (prevState.services) {
        return _objectSpread(_objectSpread({}, prevState), {}, {
          services: _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.services), {}, {
            one_rate: _objectSpread(_objectSpread({}, initialState), prevState === null || prevState === void 0 ? void 0 : prevState.services.one_rate)
          })
        });
      }
      return _objectSpread(_objectSpread({}, prevState), {}, {
        services: {
          one_rate: initialState
        }
      });
    });
  }, [setQuoteSettingsState]);
  var handleStateChange = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (name, val) {
    var allChecks = services.filter(function (s) {
      return s.index !== name && s.label.length;
    }).map(function (s) {
      return s.index;
    }).every(function (s) {
      var _state$services;
      return state === null || state === void 0 ? void 0 : (_state$services = state.services) === null || _state$services === void 0 ? void 0 : _state$services.one_rate[s];
    });
    allChecks && val ? setQuoteSettingsState(function (prevState) {
      return _objectSpread(_objectSpread({}, prevState), {}, _defineProperty({}, selectAll, true));
    }) : setQuoteSettingsState(function (prevState) {
      return _objectSpread(_objectSpread({}, prevState), {}, _defineProperty({}, selectAll, false));
    });
    setQuoteSettingsState(function (prevState) {
      return _objectSpread(_objectSpread({}, prevState), {}, {
        services: _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.services), {}, {
          one_rate: _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.services.one_rate), {}, _defineProperty({}, name, val))
        })
      });
    });
  }, [selectAll, setQuoteSettingsState, state]);
  var serviceMarkup = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    return services.map(function (_ref2) {
      var _state$services2;
      var label = _ref2.label,
        index = _ref2.index;
      return label.length ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)("div", {
        style: {
          height: '89px',
          textAlign: 'center'
        },
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_2__.Checkbox, {
          checked: state.services && (state === null || state === void 0 ? void 0 : (_state$services2 = state.services) === null || _state$services2 === void 0 ? void 0 : _state$services2.one_rate[index]) || false,
          onChange: function onChange(checked) {
            return handleStateChange(index, checked);
          }
        })
      }, label) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)("div", {
        style: {
          height: '89px'
        }
      }, label);
    });
  }, [handleStateChange, state]);
  var selectAllServices = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (checked) {
    setQuoteSettingsState(function (prevState) {
      return _objectSpread(_objectSpread({}, prevState), {}, _defineProperty({}, selectAll, checked));
    });
    services.filter(function (s) {
      return s.label.length;
    }).map(function (service) {
      return setQuoteSettingsState(function (prevState) {
        var _prevState$services;
        return _objectSpread(_objectSpread({}, prevState), {}, {
          services: _objectSpread(_objectSpread({}, prevState.services), {}, {
            one_rate: _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : (_prevState$services = prevState.services) === null || _prevState$services === void 0 ? void 0 : _prevState$services.one_rate), {}, _defineProperty({}, service.index, checked))
          })
        });
      });
    });
  }, [selectAll, setQuoteSettingsState]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.Fragment, {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Stack, {
      vertical: true,
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Stack, {
        distribution: "center",
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)("p", {
          children: "One rate"
        })
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Stack, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Stack.Item, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)("label", {
            className: "Polaris-Label__Text"
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_2__.Checkbox, {
          checked: state[selectAll],
          onChange: function onChange(checked) {
            selectAllServices(checked);
          }
        })]
      }), serviceMarkup()]
    })
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (OneRateServices);

/***/ }),

/***/ "./resources/js/src/components/installed_providers/FedexSmall/Services/Service.js":
/*!****************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/FedexSmall/Services/Service.js ***!
  \****************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Stack/Stack.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Checkbox/Checkbox.js");
/* harmony import */ var _QuoteSettings__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../QuoteSettings */ "./resources/js/src/components/installed_providers/FedexSmall/QuoteSettings.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _createForOfIteratorHelper(o, allowArrayLike) { var it = typeof Symbol !== "undefined" && o[Symbol.iterator] || o["@@iterator"]; if (!it) { if (Array.isArray(o) || (it = _unsupportedIterableToArray(o)) || allowArrayLike && o && typeof o.length === "number") { if (it) o = it; var i = 0; var F = function F() {}; return { s: F, n: function n() { if (i >= o.length) return { done: true }; return { done: false, value: o[i++] }; }, e: function e(_e) { throw _e; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var normalCompletion = true, didErr = false, err; return { s: function s() { it = it.call(o); }, n: function n() { var step = it.next(); normalCompletion = step.done; return step; }, e: function e(_e2) { didErr = true; err = _e2; }, f: function f() { try { if (!normalCompletion && it["return"] != null) it["return"](); } finally { if (didErr) throw err; } } }; }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }






var helpText = 'Markup (e.g Currency 1.00 or percentage 5%)',
  placeholder = 'Markup';
var Service = function Service(_ref) {
  var services = _ref.services,
    service_type = _ref.service_type,
    selectAll = _ref.selectAll,
    state = _ref.state,
    setQuoteSettingsState = _ref.setQuoteSettingsState;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    setQuoteSettingsState(function (prevState) {
      var servicesInitialState = {},
        type = service_type.toLowerCase();
      var _iterator = _createForOfIteratorHelper(services),
        _step;
      try {
        for (_iterator.s(); !(_step = _iterator.n()).done;) {
          var s = _step.value;
          servicesInitialState[s.index] = false;
        }
      } catch (err) {
        _iterator.e(err);
      } finally {
        _iterator.f();
      }
      if (prevState.services) {
        return _objectSpread(_objectSpread({}, prevState), {}, {
          services: _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.services), {}, _defineProperty({}, type, _objectSpread(_objectSpread({}, servicesInitialState), prevState === null || prevState === void 0 ? void 0 : prevState.services[type]))),
          markups: _objectSpread(_objectSpread({}, _QuoteSettings__WEBPACK_IMPORTED_MODULE_1__.markups), prevState === null || prevState === void 0 ? void 0 : prevState.markups)
        });
      }
      return _objectSpread(_objectSpread({}, prevState), {}, {
        services: _defineProperty({}, type, servicesInitialState),
        markups: _QuoteSettings__WEBPACK_IMPORTED_MODULE_1__.markups
      });
    });
  }, [service_type, services, setQuoteSettingsState]);
  var handleStateChange = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (name, val) {
    var markup = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : false;
    var type = service_type.toLowerCase();
    if (markup) {
      setQuoteSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), {}, {
          markups: _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.markups), {}, _defineProperty({}, name, val))
        });
      });
    } else {
      var allChecks = services.filter(function (s) {
        return s.index !== name;
      }).map(function (s) {
        return s.index;
      }).every(function (s) {
        return state === null || state === void 0 ? void 0 : state.services[type][s];
      });
      allChecks && val ? setQuoteSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), {}, _defineProperty({}, selectAll, true));
      }) : setQuoteSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), {}, _defineProperty({}, selectAll, false));
      });
      setQuoteSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), {}, {
          services: _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.services), {}, _defineProperty({}, type, _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.services[type]), {}, _defineProperty({}, name, val))))
        });
      });
    }
  }, [selectAll, service_type, services, setQuoteSettingsState, state]);
  var servicesMarkup = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    return services.map(function (_ref2) {
      var label = _ref2.label,
        index = _ref2.index,
        markup = _ref2.markup;
      return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Stack, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Stack.Item, {
          fill: true,
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.TextField, {
            label: label,
            helpText: helpText,
            placeholder: placeholder,
            value: state.markups && (state === null || state === void 0 ? void 0 : state.markups[markup]) || '',
            onChange: function onChange(value) {
              return handleStateChange(markup, value, true);
            }
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.Checkbox, {
          checked: state.services && (state === null || state === void 0 ? void 0 : state.services[service_type.toLowerCase()][index]) || false,
          onChange: function onChange(checked) {
            return handleStateChange(index, checked, false);
          }
        })]
      }, label);
    });
  }, [handleStateChange, service_type, services, state.markups, state.services]);
  var selectAllServices = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (checked) {
    setQuoteSettingsState(function (prevState) {
      return _objectSpread(_objectSpread({}, prevState), {}, _defineProperty({}, selectAll, checked));
    });
    services.map(function (service) {
      return setQuoteSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), {}, {
          services: _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.services), {}, _defineProperty({}, service_type.toLowerCase(), _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.services[service_type.toLowerCase()]), {}, _defineProperty({}, service.index, checked))))
        });
      });
    });
  }, [selectAll, service_type, services, setQuoteSettingsState]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.Fragment, {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Stack, {
      vertical: true,
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Stack, {
        distribution: "center",
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("p", {
          children: [service_type, " services"]
        })
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Stack, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Stack.Item, {
          fill: true,
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("label", {
            className: "Polaris-Label__Text",
            children: "Select all"
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.Checkbox, {
          checked: state[selectAll],
          onChange: function onChange(checked) {
            selectAllServices(checked);
          }
        })]
      }), servicesMarkup()]
    })
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Service);

/***/ }),

/***/ "./resources/js/src/components/installed_providers/FreightQuoteLtl/QuoteSettings.js":
/*!******************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/FreightQuoteLtl/QuoteSettings.js ***!
  \******************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _components_LiftGate__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./../../../components//LiftGate */ "./resources/js/src/components/LiftGate.js");
/* harmony import */ var _components_DeliveryEstimateOptions__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./../../../components//DeliveryEstimateOptions */ "./resources/js/src/components/DeliveryEstimateOptions.js");
/* harmony import */ var _components_CutOffTime__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./../../../components//CutOffTime */ "./resources/js/src/components/CutOffTime.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }






function Settings(props) {
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_DeliveryEstimateOptions__WEBPACK_IMPORTED_MODULE_2__["default"], _objectSpread({}, props)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_CutOffTime__WEBPACK_IMPORTED_MODULE_3__["default"], _objectSpread({}, props)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_LiftGate__WEBPACK_IMPORTED_MODULE_1__["default"], _objectSpread({}, props))]
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(Settings));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/GainConsulting/QuoteSettings.js":
/*!*****************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/GainConsulting/QuoteSettings.js ***!
  \*****************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _components_LiftGate__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./../../../components//LiftGate */ "./resources/js/src/components/LiftGate.js");
/* harmony import */ var _components_DeliveryEstimateOptions__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./../../../components//DeliveryEstimateOptions */ "./resources/js/src/components/DeliveryEstimateOptions.js");
/* harmony import */ var _components_CutOffTime__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./../../../components//CutOffTime */ "./resources/js/src/components/CutOffTime.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }






function Settings(props) {
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_DeliveryEstimateOptions__WEBPACK_IMPORTED_MODULE_2__["default"], _objectSpread({}, props)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_CutOffTime__WEBPACK_IMPORTED_MODULE_3__["default"], _objectSpread({}, props)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_LiftGate__WEBPACK_IMPORTED_MODULE_1__["default"], _objectSpread({}, props))]
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(Settings));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/Redhawk/QuoteSettings.js":
/*!**********************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/Redhawk/QuoteSettings.js ***!
  \**********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _components_LiftGate__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./../../../components//LiftGate */ "./resources/js/src/components/LiftGate.js");
/* harmony import */ var _components_DeliveryEstimateOptions__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./../../../components//DeliveryEstimateOptions */ "./resources/js/src/components/DeliveryEstimateOptions.js");
/* harmony import */ var _components_CutOffTime__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./../../../components//CutOffTime */ "./resources/js/src/components/CutOffTime.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }






function Settings(props) {
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_DeliveryEstimateOptions__WEBPACK_IMPORTED_MODULE_2__["default"], _objectSpread({}, props)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_CutOffTime__WEBPACK_IMPORTED_MODULE_3__["default"], _objectSpread({}, props)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_LiftGate__WEBPACK_IMPORTED_MODULE_1__["default"], _objectSpread({}, props))]
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(Settings));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/Saia/QuoteSettings.js":
/*!*******************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/Saia/QuoteSettings.js ***!
  \*******************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _components_LiftGate__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./../../../components//LiftGate */ "./resources/js/src/components/LiftGate.js");
/* harmony import */ var _components_DeliveryEstimateOptions__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./../../../components//DeliveryEstimateOptions */ "./resources/js/src/components/DeliveryEstimateOptions.js");
/* harmony import */ var _components_CutOffTime__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./../../../components//CutOffTime */ "./resources/js/src/components/CutOffTime.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }






function Settings(props) {
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_DeliveryEstimateOptions__WEBPACK_IMPORTED_MODULE_2__["default"], _objectSpread({}, props)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_CutOffTime__WEBPACK_IMPORTED_MODULE_3__["default"], _objectSpread({}, props)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_LiftGate__WEBPACK_IMPORTED_MODULE_1__["default"], _objectSpread({}, props))]
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(Settings));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/TQL/QuoteSettings.js":
/*!******************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/TQL/QuoteSettings.js ***!
  \******************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _components_LiftGate__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./../../../components//LiftGate */ "./resources/js/src/components/LiftGate.js");
/* harmony import */ var _components_DeliveryEstimateOptions__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./../../../components//DeliveryEstimateOptions */ "./resources/js/src/components/DeliveryEstimateOptions.js");
/* harmony import */ var _components_CutOffTime__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./../../../components//CutOffTime */ "./resources/js/src/components/CutOffTime.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }






function Settings(props) {
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_DeliveryEstimateOptions__WEBPACK_IMPORTED_MODULE_2__["default"], _objectSpread({}, props)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_CutOffTime__WEBPACK_IMPORTED_MODULE_3__["default"], _objectSpread({}, props)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_components_LiftGate__WEBPACK_IMPORTED_MODULE_1__["default"], _objectSpread({}, props))]
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(Settings));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/TQL/ServicesLevel.js":
/*!******************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/TQL/ServicesLevel.js ***!
  \******************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Layout/Layout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Card/Card.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Checkbox/Checkbox.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Select/Select.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _Constants_descriptions__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../../Constants/descriptions */ "./resources/js/src/Constants/descriptions.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function _toConsumableArray(arr) { return _arrayWithoutHoles(arr) || _iterableToArray(arr) || _unsupportedIterableToArray(arr) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(iter) { if (typeof Symbol !== "undefined" && iter[Symbol.iterator] != null || iter["@@iterator"] != null) return Array.from(iter); }
function _arrayWithoutHoles(arr) { if (Array.isArray(arr)) return _arrayLikeToArray(arr); }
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






var initialState = {
  standard_enabled: false,
  guaranteed_enabled: false,
  label_as_standard: false,
  label_as_guaranteed: false
};
var DESCRIPTIONS = {
  rating_method1: 'Displays a least expensive option.',
  rating_method2: 'Displays a least expensive option of each service level.',
  rating_method3: 'Displays a list of a specified number of least expensive options.',
  rating_method4: 'Displays a list of a specified number of least expensive options for each service level.',
  rating_method5: 'Displays a single rate based on an average of a specified number of least expensive options.',
  rating_method6: 'Displays a single rate based on an average of a specified number of least expensive options for each service level.'
};
var options = [{
  label: 'Cheapest',
  value: '1'
}, {
  label: 'Cheapest of each enabled service level',
  value: '2'
}, {
  label: 'Cheapest Options',
  value: '3'
}, {
  label: 'Cheapest Options of each enabled service level',
  value: '4'
}, {
  label: 'Average Rate',
  value: '5'
}, {
  label: 'Average Rate of each enabled service level',
  value: '6'
}];
var ServicesLevel = function ServicesLevel(_ref) {
  var handleStateChange = _ref.handleStateChange,
    state = _ref.state,
    setQuoteSettingsState = _ref.setQuoteSettingsState,
    quoteSettingsState = _ref.quoteSettingsState;
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(DESCRIPTIONS.rating_method1),
    _useState2 = _slicedToArray(_useState, 2),
    ratingText = _useState2[0],
    setRatingText = _useState2[1];
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    setQuoteSettingsState(function (prevState) {
      var _quoteSettingsState$r;
      return _objectSpread(_objectSpread(_objectSpread({}, initialState), prevState), {}, {
        rating_method: (_quoteSettingsState$r = quoteSettingsState.rating_method) !== null && _quoteSettingsState$r !== void 0 ? _quoteSettingsState$r : '1'
      });
    });
  }, [quoteSettingsState.rating_method, setQuoteSettingsState]);
  var isRatingMethodMatched = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (methods) {
    return methods.includes(quoteSettingsState.rating_method);
  }, [quoteSettingsState.rating_method]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Layout.AnnotatedSection, {
      title: "LTL Freight Service Levels",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Card.Section, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.FormLayout, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Checkbox, {
            label: "Standard",
            checked: state.standard_enabled || false,
            onChange: function onChange(check) {
              return handleStateChange(check, 'standard_enabled');
            }
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.FormLayout, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Checkbox, {
            label: "Guaranteed",
            checked: state.guaranteed_enabled || false,
            onChange: function onChange(check) {
              return handleStateChange(check, 'guaranteed_enabled');
            }
          })
        })]
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Layout.AnnotatedSection, {
      title: "General",
      description: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.Fragment, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("p", {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("b", {
            children: "Rating method"
          }), " - ", ratingText]
        }), isRatingMethodMatched(['3', '4', '5', '6']) && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("p", {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("b", {
            children: "Number of options"
          }), " -", ' ', _Constants_descriptions__WEBPACK_IMPORTED_MODULE_1__["default"].number_of_options]
        }), isRatingMethodMatched(['1', '2', '5', '6']) && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("p", {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("b", {
            children: "Label as"
          }), " - ", _Constants_descriptions__WEBPACK_IMPORTED_MODULE_1__["default"].label_as]
        })]
      }),
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Card.Section, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.FormLayout, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Select, {
            label: "Rating method",
            options: options,
            value: quoteSettingsState.rating_method,
            onChange: function onChange(option) {
              handleStateChange(option, 'rating_method');
              setRatingText(DESCRIPTIONS['rating_method' + option]);
            },
            helpText: ratingText
          }), isRatingMethodMatched(['3', '4', '5', '6']) && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Select, {
            label: "Number of options",
            helpText: quoteSettingsState.rating_method > 4 ? 'Number of options to include in the calculation of the average.' : 'Number of options to display in the shopping cart.',
            options: [].concat(_toConsumableArray(Array.from({
              length: 10
            }, function (_, i) {
              return (i + 1).toString();
            })), ['20']),
            value: quoteSettingsState.number_of_options,
            onChange: function onChange(option) {
              return handleStateChange(option, 'number_of_options');
            }
          }), isRatingMethodMatched(['1', '5']) && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.TextField, {
            label: "Label as",
            helpText: "What the user sees during checkout, e.g. \"Freight\". Leave blank to display the carrier name.",
            value: quoteSettingsState.label_as,
            onChange: function onChange(e) {
              return handleStateChange(e, 'label_as');
            }
          }), isRatingMethodMatched(['2', '6']) && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.Fragment, {
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.TextField, {
              label: "Standard",
              helpText: "What the user sees during checkout, e.g. \"Freight\". If left blank will default to \"Freight Standard\".",
              value: quoteSettingsState.label_as_standard || '',
              onChange: function onChange(e) {
                return handleStateChange(e, 'label_as_standard');
              }
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.TextField, {
              label: "Guaranteed",
              helpText: "What the user sees during checkout, e.g. \"Freight\". If left blank will default to \"Freight Guaranteed\".",
              value: quoteSettingsState.label_as_guaranteed || '',
              onChange: function onChange(e) {
                return handleStateChange(e, 'label_as_guaranteed');
              }
            })]
          })]
        })
      })
    })]
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (ServicesLevel);

/***/ }),

/***/ "./resources/js/src/components/installed_providers/Trinet/QuoteSettings.js":
/*!*********************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/Trinet/QuoteSettings.js ***!
  \*********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Card/Card.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Stack/Stack.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Layout/Layout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _components_GroundTransit__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./../../../components//GroundTransit */ "./resources/js/src/components/GroundTransit.js");
/* harmony import */ var _components_HazardousMaterial__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./../../../components//HazardousMaterial */ "./resources/js/src/components/HazardousMaterial.js");
/* harmony import */ var _Services_Fedex__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./Services/Fedex */ "./resources/js/src/components/installed_providers/Trinet/Services/Fedex.js");
/* harmony import */ var _Services_Purolator__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./Services/Purolator */ "./resources/js/src/components/installed_providers/Trinet/Services/Purolator.js");
/* harmony import */ var _components_DeliveryEstimateOptions__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./../../../components//DeliveryEstimateOptions */ "./resources/js/src/components/DeliveryEstimateOptions.js");
/* harmony import */ var _components_CutOffTime__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./../../../components//CutOffTime */ "./resources/js/src/components/CutOffTime.js");
/* harmony import */ var _utils_helper__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../../../utils/helper */ "./resources/js/src/utils/helper.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }












var initialSettings = {
    services: {
      fedex: {},
      purolator: {}
    },
    number_of_transit_days: '',
    ground_transit_time_restriction: 1,
    only_quote_ground_hazardous: false,
    ground_hazardous_material_fee: '',
    air_hazardous_material_fee: '',
    handling_fee: ''
  },
  services_description =
  // eslint-disable-next-line
  'The services selected will display in the cart if they are available for the origin destination addresses, \
         and if the Fedex Small Package Quotes API has been enabled for the corresponding shipping zone.';
var QuoteSettings = function QuoteSettings(props) {
  var state = props.state,
    setQuoteSettingsState = props.setQuoteSettingsState,
    handleChange = props.handleChange;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    setQuoteSettingsState(function (prevState) {
      return _objectSpread(_objectSpread({}, initialSettings), prevState);
    });
  }, [setQuoteSettingsState]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Card.Section, {
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Stack, {
          vertical: true,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)("h3", {
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)("b", {
              children: "Carrier Services"
            })
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)("p", {
            children: services_description
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Stack, {
          distribution: "fillEvenly",
          spacing: "extraLoose",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_Services_Fedex__WEBPACK_IMPORTED_MODULE_3__["default"], {
            state: state,
            setQuoteSettingsState: setQuoteSettingsState
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_Services_Purolator__WEBPACK_IMPORTED_MODULE_4__["default"], {
            state: state,
            setQuoteSettingsState: setQuoteSettingsState
          })]
        })]
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_components_DeliveryEstimateOptions__WEBPACK_IMPORTED_MODULE_5__["default"], _objectSpread({}, props)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_components_CutOffTime__WEBPACK_IMPORTED_MODULE_6__["default"], _objectSpread({}, props)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_components_GroundTransit__WEBPACK_IMPORTED_MODULE_1__["default"], {
      state: state,
      handleChange: handleChange
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_components_HazardousMaterial__WEBPACK_IMPORTED_MODULE_2__["default"], {
      state: state,
      handleChange: handleChange
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Layout.AnnotatedSection, {
      title: "Other settings",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Card.Section, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.FormLayout, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_8__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.TextField, {
            label: "Handling fee / markup",
            helpText: "Amount excluding tax. Enter an amount, e.g 3.75, or a percentage, e.g, 5%. Leave blank to disable.",
            type: "text",
            maxLength: 5,
            value: state.handling_fee,
            onChange: function onChange(val) {
              if ((0,_utils_helper__WEBPACK_IMPORTED_MODULE_7__.percentageValue)(val)) handleChange(val, 'handling_fee');
            }
          })
        })
      })
    })]
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (QuoteSettings);

/***/ }),

/***/ "./resources/js/src/components/installed_providers/Trinet/Services/Fedex.js":
/*!**********************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/Trinet/Services/Fedex.js ***!
  \**********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _Service__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./Service */ "./resources/js/src/components/installed_providers/Trinet/Services/Service.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");


var services = [{
  label: 'FedEx Ground',
  index: 'FEDEX_GROUND'
}, {
  label: 'FedEx Ground Home Delivery',
  index: 'GROUND_HOME_DELIVERY'
}, {
  label: 'FedEx Priority Overnight',
  index: 'PRIORITY_OVERNIGHT'
}, {
  label: 'FedEx Standard Overnight',
  index: 'STANDARD_OVERNIGHT'
}, {
  label: 'FedEx 2 Day AM',
  index: 'FEDEX_2_DAY_AM'
}, {
  label: 'FedEx 2 Day',
  index: 'FEDEX_2_DAY'
}, {
  label: 'FedEx Express Saver',
  index: 'FEDEX_EXPRESS_SAVER'
}, {
  label: 'FedEx International Priority',
  index: 'INTERNATIONAL_PRIORITY'
}, {
  label: 'FedEx International Economy',
  index: 'INTERNATIONAL_ECONOMY'
}];
var Fedex = function Fedex(_ref) {
  var state = _ref.state,
    setQuoteSettingsState = _ref.setQuoteSettingsState;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_Service__WEBPACK_IMPORTED_MODULE_0__["default"], {
    services: services,
    service_type: "FedEx",
    selectAll: "fedex_select_all",
    state: state,
    setQuoteSettingsState: setQuoteSettingsState
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Fedex);

/***/ }),

/***/ "./resources/js/src/components/installed_providers/Trinet/Services/Purolator.js":
/*!**************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/Trinet/Services/Purolator.js ***!
  \**************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _Service__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./Service */ "./resources/js/src/components/installed_providers/Trinet/Services/Service.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");


var services = [{
  label: 'Purolator Express 9 AM',
  index: 'PUR_PurolatorExpress9AM'
}, {
  label: 'Purolator Express 10:30 AM',
  index: 'PUR_PurolatorExpress10:30AM'
}, {
  label: 'Purolator Express',
  index: 'PUR_PurolatorExpress'
}, {
  label: 'Purolator Ground',
  index: 'PUR_Ground'
}];
var Purolator = function Purolator(_ref) {
  var state = _ref.state,
    setQuoteSettingsState = _ref.setQuoteSettingsState;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_Service__WEBPACK_IMPORTED_MODULE_0__["default"], {
    services: services,
    service_type: "Purolator",
    selectAll: "purolator_select_all",
    state: state,
    setQuoteSettingsState: setQuoteSettingsState
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Purolator);

/***/ }),

/***/ "./resources/js/src/components/installed_providers/Trinet/Services/Service.js":
/*!************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/Trinet/Services/Service.js ***!
  \************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Stack/Stack.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Checkbox/Checkbox.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _createForOfIteratorHelper(o, allowArrayLike) { var it = typeof Symbol !== "undefined" && o[Symbol.iterator] || o["@@iterator"]; if (!it) { if (Array.isArray(o) || (it = _unsupportedIterableToArray(o)) || allowArrayLike && o && typeof o.length === "number") { if (it) o = it; var i = 0; var F = function F() {}; return { s: F, n: function n() { if (i >= o.length) return { done: true }; return { done: false, value: o[i++] }; }, e: function e(_e) { throw _e; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var normalCompletion = true, didErr = false, err; return { s: function s() { it = it.call(o); }, n: function n() { var step = it.next(); normalCompletion = step.done; return step; }, e: function e(_e2) { didErr = true; err = _e2; }, f: function f() { try { if (!normalCompletion && it["return"] != null) it["return"](); } finally { if (didErr) throw err; } } }; }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }





var Service = function Service(_ref) {
  var services = _ref.services,
    service_type = _ref.service_type,
    selectAll = _ref.selectAll,
    state = _ref.state,
    setQuoteSettingsState = _ref.setQuoteSettingsState;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    setQuoteSettingsState(function (prevState) {
      var servicesInitialState = {},
        type = service_type.toLowerCase();
      var _iterator = _createForOfIteratorHelper(services),
        _step;
      try {
        for (_iterator.s(); !(_step = _iterator.n()).done;) {
          var s = _step.value;
          servicesInitialState[s.index] = false;
        }
      } catch (err) {
        _iterator.e(err);
      } finally {
        _iterator.f();
      }
      if (prevState.services) {
        return _objectSpread(_objectSpread({}, prevState), {}, {
          services: _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.services), {}, _defineProperty({}, type, _objectSpread(_objectSpread({}, servicesInitialState), prevState === null || prevState === void 0 ? void 0 : prevState.services[type])))
        });
      }
      return _objectSpread(_objectSpread({}, prevState), {}, {
        services: _defineProperty({}, type, servicesInitialState)
      });
    });
  }, [service_type, services, setQuoteSettingsState]);
  var handleStateChange = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (name, val) {
    var type = service_type.toLowerCase();
    var allChecks = services.filter(function (srvc) {
      return srvc.index !== name;
    }).map(function (s) {
      var _state$services, _state$services$type;
      return state === null || state === void 0 ? void 0 : (_state$services = state.services) === null || _state$services === void 0 ? void 0 : (_state$services$type = _state$services[type]) === null || _state$services$type === void 0 ? void 0 : _state$services$type[s.index];
    }).every(function (s) {
      return s;
    });
    allChecks && val ? setQuoteSettingsState(function (prevState) {
      return _objectSpread(_objectSpread({}, prevState), {}, _defineProperty({}, selectAll, true));
    }) : setQuoteSettingsState(function (prevState) {
      return _objectSpread(_objectSpread({}, prevState), {}, _defineProperty({}, selectAll, false));
    });
    setQuoteSettingsState(function (prevState) {
      return _objectSpread(_objectSpread({}, prevState), {}, {
        services: _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.services), {}, _defineProperty({}, type, _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.services[type]), {}, _defineProperty({}, name, val))))
      });
    });
  }, [selectAll, service_type, services, setQuoteSettingsState, state]);
  var servicesMarkup = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    return services.map(function (_ref2) {
      var _state$services2, _state$services2$serv;
      var label = _ref2.label,
        index = _ref2.index;
      return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_2__.Stack, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_2__.Stack.Item, {
          fill: true,
          children: label
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Checkbox, {
          checked: (state === null || state === void 0 ? void 0 : (_state$services2 = state.services) === null || _state$services2 === void 0 ? void 0 : (_state$services2$serv = _state$services2[service_type.toLowerCase()]) === null || _state$services2$serv === void 0 ? void 0 : _state$services2$serv[index]) || false,
          onChange: function onChange(checked) {
            return handleStateChange(index, checked);
          }
        })]
      }, label);
    });
  }, [handleStateChange, service_type, services, state.services]);
  var selectAllServices = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (checked) {
    setQuoteSettingsState(function (prevState) {
      return _objectSpread(_objectSpread({}, prevState), {}, _defineProperty({}, selectAll, checked));
    });
    services.map(function (service) {
      return setQuoteSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), {}, {
          services: _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.services), {}, _defineProperty({}, service_type.toLowerCase(), _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.services[service_type.toLowerCase()]), {}, _defineProperty({}, service.index, checked))))
        });
      });
    });
  }, [selectAll, service_type, services, setQuoteSettingsState]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.Fragment, {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_2__.Stack, {
      vertical: true,
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_2__.Stack, {
        distribution: "center",
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)("p", {
          children: [service_type, " services"]
        })
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_2__.Stack, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_2__.Stack.Item, {
          fill: true,
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)("label", {
            className: "Polaris-Label__Text",
            children: "Select all"
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Checkbox, {
          checked: state[selectAll],
          onChange: function onChange(checked) {
            selectAllServices(checked);
          }
        })]
      }), servicesMarkup()]
    })
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Service);

/***/ }),

/***/ "./resources/js/src/components/installed_providers/USPS/QuoteSettings.js":
/*!*******************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/USPS/QuoteSettings.js ***!
  \*******************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__),
/* harmony export */   "markups": () => (/* binding */ markups)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Card/Card.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Stack/Stack.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Layout/Layout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Select/Select.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _Services_DomesticServices__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./Services/DomesticServices */ "./resources/js/src/components/installed_providers/USPS/Services/DomesticServices.js");
/* harmony import */ var _Services_InternationalServices__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./Services/InternationalServices */ "./resources/js/src/components/installed_providers/USPS/Services/InternationalServices.js");
/* harmony import */ var _utils_helper__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../utils/helper */ "./resources/js/src/utils/helper.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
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








var markups = {
  FCM_mark: '',
  PME_mark: '',
  PM_mark: '',
  PMFR_mark: '',
  RG_mark: '',
  PMIE_INT_mark: '',
  PMI_INT_mark: '',
  PMIFRB_INT_mark: '',
  FCPIS_INT_mark: ''
};
var initialSettings = {
  services: {
    domestic: {},
    international: {}
  },
  markups: markups,
  pricing_level: '',
  handling_fee: ''
};
function Settings(props) {
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState2 = _slicedToArray(_useState, 2),
    loadState = _useState2[0],
    setLoadState = _useState2[1];
  var state = props.state,
    setQuoteSettingsState = props.setQuoteSettingsState,
    handleChange = props.handleChange;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    setQuoteSettingsState(function (prevState) {
      return _objectSpread(_objectSpread({}, initialSettings), prevState);
    });
    setLoadState(true);
  }, [setQuoteSettingsState]);
  return loadState && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.Card.Section, {
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Stack, {
          vertical: true,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("h3", {
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("b", {
              children: "USPS Services"
            })
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("p", {
            children: "The services selected will display in the cart if they are available for the origin and destination addresses, and if the USPS Small Package Quotes API has been enabled for the corresponding shipping zone."
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Stack, {
          distribution: "equalSpacing",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_Services_DomesticServices__WEBPACK_IMPORTED_MODULE_1__["default"], {
            state: state,
            setQuoteSettingsState: setQuoteSettingsState
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_Services_InternationalServices__WEBPACK_IMPORTED_MODULE_2__["default"], {
            state: state,
            setQuoteSettingsState: setQuoteSettingsState
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("h4", {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("i", {
            children: ["* Flat Rate services require the Standard Box Sizes feature.", ' ']
          })
        })]
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Layout.AnnotatedSection, {
      title: "Rate tier",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.Card.Section, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.FormLayout, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Select, {
            options: [{
              label: 'Select rate tier',
              value: ''
            }, {
              label: 'Retail (at Post Office)',
              value: 'retail'
            }, {
              label: 'Commercial Basic',
              value: 'commercialBase'
            }, {
              label: 'Commercial Plus',
              value: 'commercialPlus'
            }],
            label: "",
            value: state.pricing_level,
            onChange: function onChange(val) {
              return handleChange(val, 'pricing_level');
            }
          })
        })
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Layout.AnnotatedSection, {
      title: "Other settings",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.Card.Section, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.FormLayout, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "Handling fee / markup",
            helpText: "Amount excluding tax. Enter an amount, e.g 3.75, or a percentage, e.g, 5%. Leave blank to disable.",
            type: "text",
            maxLength: 5,
            value: state.handling_fee,
            onChange: function onChange(val) {
              if ((0,_utils_helper__WEBPACK_IMPORTED_MODULE_3__.percentageValue)(val)) handleChange(val, 'handling_fee');
            }
          })
        })
      })
    })]
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(Settings));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/USPS/Services/DomesticServices.js":
/*!*******************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/USPS/Services/DomesticServices.js ***!
  \*******************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _Service__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./Service */ "./resources/js/src/components/installed_providers/USPS/Services/Service.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");


var usps = 'USPS ',
  services = [{
    label: usps + 'First Class Mail',
    index: 'First_Class_Mail',
    markup: 'First_Class_Mail_mark'
  }, {
    label: usps + 'Priority Mail Express',
    index: 'Priority_Mail_Express',
    markup: 'Priority_Mail_Express_mark'
  }, {
    label: usps + 'Priority Mail',
    index: 'Priority_Mail',
    markup: 'Priority_Mail_mark'
  }, {
    label: usps + 'Priority Mail Flat Rate*',
    index: 'Priority_Mail_Flat_Rate',
    markup: 'Priority_Mail_Flat_Rate_mark'
  }, {
    label: usps + 'Retail Ground',
    index: 'Retail_Ground',
    markup: 'Retail_Ground_mark'
  }];
var DomesticServices = function DomesticServices(_ref) {
  var state = _ref.state,
    setQuoteSettingsState = _ref.setQuoteSettingsState;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_Service__WEBPACK_IMPORTED_MODULE_0__["default"], {
    state: state,
    setQuoteSettingsState: setQuoteSettingsState,
    service_type: "Domestic",
    services: services,
    selectAll: "domestic_select_all",
    selectAllText: "All Domestic Service Levels"
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (DomesticServices);

/***/ }),

/***/ "./resources/js/src/components/installed_providers/USPS/Services/InternationalServices.js":
/*!************************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/USPS/Services/InternationalServices.js ***!
  \************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _Service__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./Service */ "./resources/js/src/components/installed_providers/USPS/Services/Service.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");


var usps = 'USPS ',
  services = [{
    label: usps + 'Priority Mail International Express',
    index: 'Priority_Mail_International_Express',
    markup: 'Priority_Mail_International_Express_INT_mark'
  }, {
    label: usps + 'Priority Mail International',
    index: 'Priority_Mail_International',
    markup: 'Priority_Mail_International_INT_mark'
  }, {
    label: usps + 'Priority Mail International Flat Rate Box*',
    index: 'Priority_Mail_International_Flat_Rate_Box',
    markup: 'Priority_Mail_International_Flat_Rate_Box_INT_mark'
  }, {
    label: usps + 'First-Class Package International Service',
    index: 'First-Class_Package_International_Service',
    markup: 'Class_Package_International_Service_INT_mark'
  }];
var InternationalServices = function InternationalServices(_ref) {
  var state = _ref.state,
    setQuoteSettingsState = _ref.setQuoteSettingsState;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_Service__WEBPACK_IMPORTED_MODULE_0__["default"], {
    state: state,
    setQuoteSettingsState: setQuoteSettingsState,
    selectAll: "international_select_all",
    service_type: "International",
    services: services,
    selectAllText: "All International Service Levels"
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (InternationalServices);

/***/ }),

/***/ "./resources/js/src/components/installed_providers/USPS/Services/Service.js":
/*!**********************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/USPS/Services/Service.js ***!
  \**********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Stack/Stack.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Checkbox/Checkbox.js");
/* harmony import */ var _QuoteSettings__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../QuoteSettings */ "./resources/js/src/components/installed_providers/USPS/QuoteSettings.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _createForOfIteratorHelper(o, allowArrayLike) { var it = typeof Symbol !== "undefined" && o[Symbol.iterator] || o["@@iterator"]; if (!it) { if (Array.isArray(o) || (it = _unsupportedIterableToArray(o)) || allowArrayLike && o && typeof o.length === "number") { if (it) o = it; var i = 0; var F = function F() {}; return { s: F, n: function n() { if (i >= o.length) return { done: true }; return { done: false, value: o[i++] }; }, e: function e(_e) { throw _e; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var normalCompletion = true, didErr = false, err; return { s: function s() { it = it.call(o); }, n: function n() { var step = it.next(); normalCompletion = step.done; return step; }, e: function e(_e2) { didErr = true; err = _e2; }, f: function f() { try { if (!normalCompletion && it["return"] != null) it["return"](); } finally { if (didErr) throw err; } } }; }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }






var helpText = 'Markup (e.g Currency 1.00 or percentage 5%)',
  placeholder = 'Markup';
var Service = function Service(_ref) {
  var services = _ref.services,
    service_type = _ref.service_type,
    selectAll = _ref.selectAll,
    state = _ref.state,
    setQuoteSettingsState = _ref.setQuoteSettingsState,
    selectAllText = _ref.selectAllText;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    setQuoteSettingsState(function (prevState) {
      var servicesInitialState = {},
        type = service_type.toLowerCase();
      var _iterator = _createForOfIteratorHelper(services),
        _step;
      try {
        for (_iterator.s(); !(_step = _iterator.n()).done;) {
          var s = _step.value;
          servicesInitialState[s.index] = false;
        }
      } catch (err) {
        _iterator.e(err);
      } finally {
        _iterator.f();
      }
      if (prevState.services) {
        return _objectSpread(_objectSpread({}, prevState), {}, {
          services: _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.services), {}, _defineProperty({}, type, _objectSpread(_objectSpread({}, servicesInitialState), prevState === null || prevState === void 0 ? void 0 : prevState.services[type]))),
          markups: _objectSpread(_objectSpread({}, _QuoteSettings__WEBPACK_IMPORTED_MODULE_1__.markups), prevState === null || prevState === void 0 ? void 0 : prevState.markups)
        });
      }
      return _objectSpread(_objectSpread({}, prevState), {}, {
        services: _defineProperty({}, type, servicesInitialState),
        markups: _QuoteSettings__WEBPACK_IMPORTED_MODULE_1__.markups
      });
    });
  }, [service_type, services, setQuoteSettingsState]);
  var handleStateChange = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (name, val) {
    var markup = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : false;
    var type = service_type.toLowerCase();
    if (markup) {
      setQuoteSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), {}, {
          markups: _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.markups), {}, _defineProperty({}, name, val))
        });
      });
    } else {
      var allChecks = services.filter(function (s) {
        return s.index !== name;
      }).map(function (s) {
        return s.index;
      }).every(function (s) {
        return state === null || state === void 0 ? void 0 : state.services[type][s];
      });
      allChecks && val ? setQuoteSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), {}, _defineProperty({}, selectAll, true));
      }) : setQuoteSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), {}, _defineProperty({}, selectAll, false));
      });
      setQuoteSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), {}, {
          services: _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.services), {}, _defineProperty({}, type, _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.services[type]), {}, _defineProperty({}, name, val))))
        });
      });
    }
  }, [selectAll, service_type, services, setQuoteSettingsState, state]);
  var servicesMarkup = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    return services.map(function (_ref2) {
      var label = _ref2.label,
        index = _ref2.index,
        markup = _ref2.markup;
      return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Stack, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Stack.Item, {
          fill: true,
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.TextField, {
            label: label,
            helpText: helpText,
            placeholder: placeholder,
            value: state.markups && (state === null || state === void 0 ? void 0 : state.markups[markup]) || '',
            onChange: function onChange(value) {
              return handleStateChange(markup, value, true);
            }
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.Checkbox, {
          checked: state.services && (state === null || state === void 0 ? void 0 : state.services[service_type.toLowerCase()][index]) || false,
          onChange: function onChange(checked) {
            return handleStateChange(index, checked, false);
          }
        })]
      }, label);
    });
  }, [handleStateChange, service_type, services, state.markups, state.services]);
  var selectAllServices = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (checked) {
    setQuoteSettingsState(function (prevState) {
      return _objectSpread(_objectSpread({}, prevState), {}, _defineProperty({}, selectAll, checked));
    });
    services.map(function (service) {
      return setQuoteSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), {}, {
          services: _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.services), {}, _defineProperty({}, service_type.toLowerCase(), _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.services[service_type.toLowerCase()]), {}, _defineProperty({}, service.index, checked))))
        });
      });
    });
  }, [selectAll, service_type, services, setQuoteSettingsState]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.Fragment, {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Stack, {
      vertical: true,
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Stack, {
        distribution: "center",
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("p", {
          children: [service_type, " services"]
        })
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Stack, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Stack.Item, {
          fill: true,
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("label", {
            className: "Polaris-Label__Text",
            children: selectAllText
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.Checkbox, {
          checked: state[selectAll],
          onChange: function onChange(checked) {
            selectAllServices(checked);
          }
        })]
      }), servicesMarkup()]
    })
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Service);

/***/ }),

/***/ "./resources/js/src/components/installed_providers/UpsSmall/QuoteSettings.js":
/*!***********************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/UpsSmall/QuoteSettings.js ***!
  \***********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__),
/* harmony export */   "markups": () => (/* binding */ markups)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Card/Card.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Stack/Stack.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Layout/Layout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/RadioButton/RadioButton.js");
/* harmony import */ var _Services_DomesticServices__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./Services/DomesticServices */ "./resources/js/src/components/installed_providers/UpsSmall/Services/DomesticServices.js");
/* harmony import */ var _Services_InternationalServices__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./Services/InternationalServices */ "./resources/js/src/components/installed_providers/UpsSmall/Services/InternationalServices.js");
/* harmony import */ var _components_DeliveryEstimateOptions__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./../../../components//DeliveryEstimateOptions */ "./resources/js/src/components/DeliveryEstimateOptions.js");
/* harmony import */ var _components_CutOffTime__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./../../../components//CutOffTime */ "./resources/js/src/components/CutOffTime.js");
/* harmony import */ var _components_GroundTransit__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./../../../components//GroundTransit */ "./resources/js/src/components/GroundTransit.js");
/* harmony import */ var _components_HazardousMaterial__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./../../../components//HazardousMaterial */ "./resources/js/src/components/HazardousMaterial.js");
/* harmony import */ var _Services_ContractServices__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./Services/ContractServices */ "./resources/js/src/components/installed_providers/UpsSmall/Services/ContractServices.js");
/* harmony import */ var _utils_helper__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../../../utils/helper */ "./resources/js/src/utils/helper.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
var _markups;
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
function _iterableToArrayLimit(arr, i) { var _i = null == arr ? null : "undefined" != typeof Symbol && arr[Symbol.iterator] || arr["@@iterator"]; if (null != _i) { var _s, _e, _x, _r, _arr = [], _n = !0, _d = !1; try { if (_x = (_i = _i.call(arr)).next, 0 === i) { if (Object(_i) !== _i) return; _n = !1; } else for (; !(_n = (_s = _x.call(_i)).done) && (_arr.push(_s.value), _arr.length !== i); _n = !0) { ; } } catch (err) { _d = !0, _e = err; } finally { try { if (!_n && null != _i["return"] && (_r = _i["return"](), Object(_r) !== _r)) return; } finally { if (_d) throw _e; } } return _arr; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }













var prefix = 'shopify_UPS_';
var markups = (_markups = {}, _defineProperty(_markups, prefix + 'Ground_mark', ''), _defineProperty(_markups, prefix + '2nd_Day_PM_mark', ''), _defineProperty(_markups, prefix + '2nd_Day_AM_mark', ''), _defineProperty(_markups, prefix + 'Next_Day_Air_Saver_mark', ''), _defineProperty(_markups, prefix + 'Next_Day_Air_mark', ''), _defineProperty(_markups, prefix + 'Next_Day_Early_AM_mark', ''), _defineProperty(_markups, prefix + '3_Day_Select_mark', ''), _defineProperty(_markups, prefix + 'standard_to_canada_mark', ''), _defineProperty(_markups, prefix + 'worldwide_expedited_mark', ''), _defineProperty(_markups, prefix + 'worldwide_saver_mark', ''), _defineProperty(_markups, prefix + 'worldwide_express_mar', ''), _defineProperty(_markups, prefix + 'worldwide_express_plus_mark', ''), _defineProperty(_markups, prefix + 'SurePost_LT_1LB_mark', ''), _defineProperty(_markups, prefix + 'SurePost_EG_1LB_mark', ''), _defineProperty(_markups, prefix + 'SurePost_Bound_Printed_Matter_mark', ''), _defineProperty(_markups, prefix + 'SurePost_Media_mark', ''), _defineProperty(_markups, prefix + 'Ground_with_Freight_Pricing_mark', ''), _markups);
var initialSettings = {
  services: {
    domestic: {},
    international: {},
    contract: {}
  },
  markups: markups,
  delivery_estimate_options: 1,
  order_cut_off_time: '',
  fulfillment_offset_days: '',
  all_week_days_select: true,
  week_days: [1, 2, 3, 4, 5],
  number_of_transit_days: '',
  ground_transit_time_restriction: 1,
  only_quote_ground_hazardous: false,
  ground_hazardous_material_fee: '',
  air_hazardous_material_fee: '',
  handling_fee: '',
  negotiated_rates: 1
};
function Settings(_ref) {
  var state = _ref.state,
    setQuoteSettingsState = _ref.setQuoteSettingsState,
    handleChange = _ref.handleChange;
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState2 = _slicedToArray(_useState, 2),
    loadState = _useState2[0],
    setLoadState = _useState2[1];
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    setQuoteSettingsState(function (prevState) {
      return _objectSpread(_objectSpread({}, initialSettings), prevState);
    });
    setLoadState(true);
  }, [setQuoteSettingsState]);
  return loadState && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.Card.Section, {
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Stack, {
          vertical: true,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("h3", {
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("b", {
              children: "UPS Services"
            })
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("p", {
            children: "The services selected will display in the cart if they are available for the origin and destination addresses, and if the UPS Small Package Quotes API has been enabled for the corresponding shipping zone."
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Stack, {
          distribution: "equalSpacing",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_Services_DomesticServices__WEBPACK_IMPORTED_MODULE_1__["default"], {
            state: state,
            setQuoteSettingsState: setQuoteSettingsState
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_Services_InternationalServices__WEBPACK_IMPORTED_MODULE_2__["default"], {
            state: state,
            setQuoteSettingsState: setQuoteSettingsState
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("h2", {
            className: "Polaris-Heading",
            children: "UPS contract services"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("p", {
            children: "To have access to UPS contract services, they must be enabled on your account."
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Stack, {
            distribution: "equalSpacing",
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Stack.Item, {
              children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_Services_ContractServices__WEBPACK_IMPORTED_MODULE_7__["default"], {
                state: state,
                setQuoteSettingsState: setQuoteSettingsState
              })
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Stack.Item, {})]
          })]
        })]
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_components_DeliveryEstimateOptions__WEBPACK_IMPORTED_MODULE_3__["default"], {
      state: state,
      handleChange: handleChange
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_components_CutOffTime__WEBPACK_IMPORTED_MODULE_4__["default"], {
      state: state,
      handleChange: handleChange,
      setQuoteSettingsState: setQuoteSettingsState
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_components_GroundTransit__WEBPACK_IMPORTED_MODULE_5__["default"], {
      state: state,
      handleChange: handleChange
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_components_HazardousMaterial__WEBPACK_IMPORTED_MODULE_6__["default"], {
      state: state,
      handleChange: handleChange
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.Layout.AnnotatedSection, {
      title: "Other settings",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.Card.Section, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.FormLayout, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.TextField, {
            label: "Handling fee / markup",
            helpText: "Amount excluding tax. Enter an amount, e.g 3.75, or a percentage, e.g, 5%. Leave blank to disable.",
            type: "text",
            maxLength: 5
            //pattern='[0-9+.?(0-9){2}?]+%?$'
            ,
            value: state.handling_fee,
            onChange: function onChange(val) {
              if ((0,_utils_helper__WEBPACK_IMPORTED_MODULE_8__.percentageValue)(val)) handleChange(val, 'handling_fee');
            }
          })
        })
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.Layout.AnnotatedSection, {
      title: "Rate source",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.Card.Section, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.FormLayout, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_15__.RadioButton, {
            label: "Use my negotiated rates.",
            checked: state.negotiated_rates === 1 || false,
            onChange: function onChange(val) {
              return handleChange(1, 'negotiated_rates');
            }
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_15__.RadioButton, {
            label: "Use retail (list) rates.",
            checked: state.negotiated_rates === 2 || false,
            onChange: function onChange(val) {
              return handleChange(2, 'negotiated_rates');
            }
          })]
        })
      })
    })]
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(Settings));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/UpsSmall/Services/ContractServices.js":
/*!***********************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/UpsSmall/Services/ContractServices.js ***!
  \***********************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _Service__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./Service */ "./resources/js/src/components/installed_providers/UpsSmall/Services/Service.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");



var ups = 'UPS ',
  prefix = 'shopify_UPS_',
  services = [{
    label: ups + 'SurePost Less than 1LB',
    index: prefix + 'SurePost_LT_1LB',
    markup: prefix + 'SurePost_LT_1LB_mark'
  }, {
    label: ups + 'SurePost 1LB or greater',
    index: prefix + 'SurePost_EG_1LB',
    markup: prefix + 'SurePost_EG_1LB_mark'
  }, {
    label: ups + 'SurePost Bound Printed Matter',
    index: prefix + 'SurePost_Bound_Printed_Matter',
    markup: prefix + 'SurePost_Bound_Printed_Matter_mark'
  }, {
    label: ups + 'SurePost Media Mail',
    index: prefix + 'SurePost_Media',
    markup: prefix + 'SurePost_Media_mark'
  }, {
    label: ups + 'Ground with Freight Pricing',
    index: prefix + 'Ground_with_Freight_Pricing',
    markup: prefix + 'Ground_with_Freight_Pricing_mark'
  }];
var ContractServices = function ContractServices(_ref) {
  var state = _ref.state,
    setQuoteSettingsState = _ref.setQuoteSettingsState;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_Service__WEBPACK_IMPORTED_MODULE_1__["default"], {
    state: state,
    setQuoteSettingsState: setQuoteSettingsState,
    service_type: "Contract",
    services: services,
    selectAll: "contract_select_all",
    selectAllText: "Select all",
    showTitle: false
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (ContractServices);

/***/ }),

/***/ "./resources/js/src/components/installed_providers/UpsSmall/Services/DomesticServices.js":
/*!***********************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/UpsSmall/Services/DomesticServices.js ***!
  \***********************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _Service__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./Service */ "./resources/js/src/components/installed_providers/UpsSmall/Services/Service.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");


var ups = 'UPS ',
  prefix = 'shopify_UPS_',
  services = [{
    label: ups + 'Ground',
    index: prefix + 'Ground',
    markup: prefix + 'Ground_mark'
  }, {
    label: ups + '2nd Day Air',
    index: prefix + '2nd_Day_PM',
    markup: prefix + '2nd_Day_PM_mark'
  }, {
    label: ups + '2nd Day Air A.M.',
    index: prefix + '2nd_Day_AM',
    markup: prefix + '2nd_Day_AM_mark'
  }, {
    label: ups + 'Next Day Air Saver',
    index: prefix + 'Next_Day_Air_Saver',
    markup: prefix + 'Next_Day_Air_Saver_mark'
  }, {
    label: ups + 'Next Day Air',
    index: prefix + 'Next_Day_Air',
    markup: prefix + 'Next_Day_Air_mark'
  }, {
    label: ups + 'Next Day Air Early',
    index: prefix + 'Next_Day_Early_AM',
    markup: prefix + 'Next_Day_Early_AM_mark'
  }, {
    label: ups + '3 Day Select',
    index: prefix + '3_Day_Select',
    markup: prefix + '3_Day_Select_mark'
  }];
var DomesticServices = function DomesticServices(_ref) {
  var state = _ref.state,
    setQuoteSettingsState = _ref.setQuoteSettingsState;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_Service__WEBPACK_IMPORTED_MODULE_0__["default"], {
    state: state,
    setQuoteSettingsState: setQuoteSettingsState,
    service_type: "Domestic",
    services: services,
    selectAll: "domestic_select_all",
    selectAllText: "Select all",
    showTitle: true
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (DomesticServices);

/***/ }),

/***/ "./resources/js/src/components/installed_providers/UpsSmall/Services/InternationalServices.js":
/*!****************************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/UpsSmall/Services/InternationalServices.js ***!
  \****************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _Service__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./Service */ "./resources/js/src/components/installed_providers/UpsSmall/Services/Service.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");


var ups = 'UPS ',
  prefix = 'ups_',
  services = [{
    label: ups + 'Priority Standard',
    index: prefix + 'standard_to_canada',
    markup: prefix + 'standard_to_canada_mark'
  }, {
    label: ups + 'Worldwide Expedited',
    index: prefix + 'worldwide_expedited',
    markup: prefix + 'worldwide_expedited_mark'
  }, {
    label: ups + 'Worldwide Saver',
    index: prefix + 'worldwide_saver',
    markup: prefix + 'worldwide_saver_mark'
  }, {
    label: ups + 'Worldwide Express',
    index: prefix + 'worldwide_express',
    markup: prefix + 'worldwide_express_mar'
  }, {
    label: ups + 'Worldwide Express Plus',
    index: prefix + 'worldwide_express_plus',
    markup: prefix + 'worldwide_express_plus_mark'
  }];
var InternationalServices = function InternationalServices(_ref) {
  var state = _ref.state,
    setQuoteSettingsState = _ref.setQuoteSettingsState;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_Service__WEBPACK_IMPORTED_MODULE_0__["default"], {
    state: state,
    setQuoteSettingsState: setQuoteSettingsState,
    selectAll: "international_select_all",
    service_type: "International",
    services: services,
    selectAllText: "Select all",
    showTitle: true
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (InternationalServices);

/***/ }),

/***/ "./resources/js/src/components/installed_providers/UpsSmall/Services/Service.js":
/*!**************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/UpsSmall/Services/Service.js ***!
  \**************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Stack/Stack.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Checkbox/Checkbox.js");
/* harmony import */ var _components_installed_providers_UpsSmall_QuoteSettings__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../../../components/installed_providers/UpsSmall/QuoteSettings */ "./resources/js/src/components/installed_providers/UpsSmall/QuoteSettings.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _createForOfIteratorHelper(o, allowArrayLike) { var it = typeof Symbol !== "undefined" && o[Symbol.iterator] || o["@@iterator"]; if (!it) { if (Array.isArray(o) || (it = _unsupportedIterableToArray(o)) || allowArrayLike && o && typeof o.length === "number") { if (it) o = it; var i = 0; var F = function F() {}; return { s: F, n: function n() { if (i >= o.length) return { done: true }; return { done: false, value: o[i++] }; }, e: function e(_e) { throw _e; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var normalCompletion = true, didErr = false, err; return { s: function s() { it = it.call(o); }, n: function n() { var step = it.next(); normalCompletion = step.done; return step; }, e: function e(_e2) { didErr = true; err = _e2; }, f: function f() { try { if (!normalCompletion && it["return"] != null) it["return"](); } finally { if (didErr) throw err; } } }; }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }






var helpText = 'Markup (e.g Currency 1.00 or percentage 5%)',
  placeholder = 'Markup';
var Service = function Service(_ref) {
  var services = _ref.services,
    service_type = _ref.service_type,
    selectAll = _ref.selectAll,
    state = _ref.state,
    setQuoteSettingsState = _ref.setQuoteSettingsState,
    selectAllText = _ref.selectAllText,
    showTitle = _ref.showTitle;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    setQuoteSettingsState(function (prevState) {
      var servicesInitialState = {},
        type = service_type.toLowerCase();
      var _iterator = _createForOfIteratorHelper(services),
        _step;
      try {
        for (_iterator.s(); !(_step = _iterator.n()).done;) {
          var s = _step.value;
          servicesInitialState[s.index] = false;
        }
      } catch (err) {
        _iterator.e(err);
      } finally {
        _iterator.f();
      }
      if (prevState.services) {
        var _prevState$services;
        return _objectSpread(_objectSpread({}, prevState), {}, {
          services: _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.services), {}, _defineProperty({}, type, _objectSpread(_objectSpread({}, servicesInitialState), prevState === null || prevState === void 0 ? void 0 : (_prevState$services = prevState.services) === null || _prevState$services === void 0 ? void 0 : _prevState$services[type]))),
          markups: _objectSpread(_objectSpread({}, _components_installed_providers_UpsSmall_QuoteSettings__WEBPACK_IMPORTED_MODULE_1__.markups), prevState === null || prevState === void 0 ? void 0 : prevState.markups)
        });
      }
      return _objectSpread(_objectSpread({}, prevState), {}, {
        services: _defineProperty({}, type, servicesInitialState),
        markups: _components_installed_providers_UpsSmall_QuoteSettings__WEBPACK_IMPORTED_MODULE_1__.markups
      });
    });
  }, [service_type, services, setQuoteSettingsState]);
  var handleStateChange = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (name, val) {
    var markup = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : false;
    var type = service_type.toLowerCase();
    if (markup) {
      setQuoteSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), {}, {
          markups: _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.markups), {}, _defineProperty({}, name, val))
        });
      });
    } else {
      var allChecks = services.filter(function (s) {
        return s.index !== name;
      }).map(function (s) {
        return s.index;
      }).every(function (s) {
        return state === null || state === void 0 ? void 0 : state.services[type][s];
      });
      allChecks && val ? setQuoteSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), {}, _defineProperty({}, selectAll, true));
      }) : setQuoteSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), {}, _defineProperty({}, selectAll, false));
      });
      setQuoteSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), {}, {
          services: _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.services), {}, _defineProperty({}, type, _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.services[type]), {}, _defineProperty({}, name, val))))
        });
      });
    }
  }, [selectAll, service_type, services, setQuoteSettingsState, state]);
  var servicesMarkup = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    return services.map(function (_ref2) {
      var _state$services;
      var label = _ref2.label,
        index = _ref2.index,
        markup = _ref2.markup;
      return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Stack, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Stack.Item, {
          fill: true,
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.TextField, {
            label: label,
            helpText: helpText,
            placeholder: placeholder,
            value: state.markups && (state === null || state === void 0 ? void 0 : state.markups[markup]) || '',
            onChange: function onChange(value) {
              return handleStateChange(markup, value, true);
            }
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.Checkbox, {
          checked: state.services && (state === null || state === void 0 ? void 0 : (_state$services = state.services) === null || _state$services === void 0 ? void 0 : _state$services[service_type.toLowerCase()][index]) || false,
          onChange: function onChange(checked) {
            return handleStateChange(index, checked, false);
          }
        })]
      }, label);
    });
  }, [handleStateChange, service_type, services, state.services, state.markups]);
  var selectAllServices = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (checked) {
    setQuoteSettingsState(function (prevState) {
      return _objectSpread(_objectSpread({}, prevState), {}, _defineProperty({}, selectAll, checked));
    });
    services.map(function (service) {
      return setQuoteSettingsState(function (prevState) {
        var _prevState$services2;
        return _objectSpread(_objectSpread({}, prevState), {}, {
          services: _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : prevState.services), {}, _defineProperty({}, service_type.toLowerCase(), _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : (_prevState$services2 = prevState.services) === null || _prevState$services2 === void 0 ? void 0 : _prevState$services2[service_type.toLowerCase()]), {}, _defineProperty({}, service.index, checked))))
        });
      });
    });
  }, [selectAll, service_type, services, setQuoteSettingsState]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.Fragment, {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Stack, {
      vertical: true,
      children: [showTitle && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Stack, {
        distribution: "center",
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("p", {
          children: [service_type, " services"]
        })
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Stack, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Stack.Item, {
          fill: true,
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("label", {
            className: "Polaris-Label__Text",
            children: selectAllText
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.Checkbox, {
          checked: state[selectAll],
          onChange: function onChange(checked) {
            selectAllServices(checked);
          }
        })]
      }), servicesMarkup()]
    })
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Service);

/***/ }),

/***/ "./resources/js/src/tabs_layout/tabs.js":
/*!**********************************************!*\
  !*** ./resources/js/src/tabs_layout/tabs.js ***!
  \**********************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Page/Page.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Card/Card.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Tabs/Tabs.js");
/* harmony import */ var _components_QuoteSettings__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../components/QuoteSettings */ "./resources/js/src/components/QuoteSettings.js");
/* harmony import */ var _components_Carriers__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../components/Carriers */ "./resources/js/src/components/Carriers.js");
/* harmony import */ var _Constants_constants__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../Constants/constants */ "./resources/js/src/Constants/constants.js");
/* harmony import */ var _shopify_polaris_dist_styles_css__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @shopify/polaris/dist/styles.css */ "./node_modules/@shopify/polaris/dist/styles.css");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
function _iterableToArrayLimit(arr, i) { var _i = null == arr ? null : "undefined" != typeof Symbol && arr[Symbol.iterator] || arr["@@iterator"]; if (null != _i) { var _s, _e, _x, _r, _arr = [], _n = !0, _d = !1; try { if (_x = (_i = _i.call(arr)).next, 0 === i) { if (Object(_i) !== _i) return; _n = !1; } else for (; !(_n = (_s = _x.call(_i)).done) && (_arr.push(_s.value), _arr.length !== i); _n = !0) { ; } } catch (err) { _d = !0, _e = err; } finally { try { if (!_n && null != _i["return"] && (_r = _i["return"](), Object(_r) !== _r)) return; } finally { if (_d) throw _e; } } return _arr; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }








function TabsLayout(_ref) {
  var slug = _ref.slug,
    id = _ref.id;
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(0),
    _useState2 = _slicedToArray(_useState, 2),
    selected = _useState2[0],
    setSelected = _useState2[1];
  var handleTabChange = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (selectedTabIndex) {
    return setSelected(selectedTabIndex);
  }, []);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    setSelected(0);
  }, [slug]);
  var tabs = [_Constants_constants__WEBPACK_IMPORTED_MODULE_3__["default"].GC_SLUG, _Constants_constants__WEBPACK_IMPORTED_MODULE_3__["default"].TQL_SLUG, _Constants_constants__WEBPACK_IMPORTED_MODULE_3__["default"].FREIGHTQUOTE_SLUG, _Constants_constants__WEBPACK_IMPORTED_MODULE_3__["default"].REDHAWK_SLUG, _Constants_constants__WEBPACK_IMPORTED_MODULE_3__["default"].ECHO_SLUG].includes(slug) ? [{
    id: 'connection-settinngs-1',
    content: 'Quote Settings',
    accessibilityLabel: 'Quote Settinngs',
    panelID: 'quote-settinngs-content-1'
  }, {
    id: 'carriers-1',
    content: 'Carriers',
    accessibilityLabel: 'Quote Settinngs',
    panelID: 'carriers-content-1'
  }] : [{
    id: 'connection-settinngs-1',
    content: 'Quote Settings',
    accessibilityLabel: 'Quote Settinngs',
    panelID: 'quote-settinngs-content-1'
  }];
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Page, {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Card, {
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Tabs, {
        tabs: tabs,
        selected: selected,
        onSelect: handleTabChange,
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Card.Section, {
          children: [selected === 0 && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_components_QuoteSettings__WEBPACK_IMPORTED_MODULE_1__["default"], {
            slug: slug,
            id: id
          }), selected === 1 && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_components_Carriers__WEBPACK_IMPORTED_MODULE_2__["default"], {
            slug: slug,
            id: id
          })]
        })
      })
    })
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (TabsLayout);

/***/ }),

/***/ "./node_modules/classnames/index.js":
/*!******************************************!*\
  !*** ./node_modules/classnames/index.js ***!
  \******************************************/
/***/ ((module, exports) => {

var __WEBPACK_AMD_DEFINE_ARRAY__, __WEBPACK_AMD_DEFINE_RESULT__;/*!
	Copyright (c) 2018 Jed Watson.
	Licensed under the MIT License (MIT), see
	http://jedwatson.github.io/classnames
*/
/* global define */

(function () {
	'use strict';

	var hasOwn = {}.hasOwnProperty;
	var nativeCodeString = '[native code]';

	function classNames() {
		var classes = [];

		for (var i = 0; i < arguments.length; i++) {
			var arg = arguments[i];
			if (!arg) continue;

			var argType = typeof arg;

			if (argType === 'string' || argType === 'number') {
				classes.push(arg);
			} else if (Array.isArray(arg)) {
				if (arg.length) {
					var inner = classNames.apply(null, arg);
					if (inner) {
						classes.push(inner);
					}
				}
			} else if (argType === 'object') {
				if (arg.toString !== Object.prototype.toString && !arg.toString.toString().includes('[native code]')) {
					classes.push(arg.toString());
					continue;
				}

				for (var key in arg) {
					if (hasOwn.call(arg, key) && arg[key]) {
						classes.push(key);
					}
				}
			}
		}

		return classes.join(' ');
	}

	if ( true && module.exports) {
		classNames.default = classNames;
		module.exports = classNames;
	} else if (true) {
		// register as 'classnames', consistent with npm package name
		!(__WEBPACK_AMD_DEFINE_ARRAY__ = [], __WEBPACK_AMD_DEFINE_RESULT__ = (function () {
			return classNames;
		}).apply(exports, __WEBPACK_AMD_DEFINE_ARRAY__),
		__WEBPACK_AMD_DEFINE_RESULT__ !== undefined && (module.exports = __WEBPACK_AMD_DEFINE_RESULT__));
	} else {}
}());


/***/ }),

/***/ "./node_modules/react-animate-height/lib/AnimateHeight.js":
/*!****************************************************************!*\
  !*** ./node_modules/react-animate-height/lib/AnimateHeight.js ***!
  \****************************************************************/
/***/ ((__unused_webpack_module, exports, __webpack_require__) => {

"use strict";


Object.defineProperty(exports, "__esModule", ({
  value: true
}));

var _typeof = typeof Symbol === "function" && typeof Symbol.iterator === "symbol" ? function (obj) { return typeof obj; } : function (obj) { return obj && typeof Symbol === "function" && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; };

var _extends = Object.assign || function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; };

var _createClass = function () { function defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, descriptor.key, descriptor); } } return function (Constructor, protoProps, staticProps) { if (protoProps) defineProperties(Constructor.prototype, protoProps); if (staticProps) defineProperties(Constructor, staticProps); return Constructor; }; }();

var _react = __webpack_require__(/*! react */ "./node_modules/react/index.js");

var _react2 = _interopRequireDefault(_react);

var _propTypes = __webpack_require__(/*! prop-types */ "./node_modules/prop-types/index.js");

var _propTypes2 = _interopRequireDefault(_propTypes);

var _classnames = __webpack_require__(/*! classnames */ "./node_modules/classnames/index.js");

var _classnames2 = _interopRequireDefault(_classnames);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

function _defineProperty(obj, key, value) { if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }

function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }

function _possibleConstructorReturn(self, call) { if (!self) { throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); } return call && (typeof call === "object" || typeof call === "function") ? call : self; }

function _inherits(subClass, superClass) { if (typeof superClass !== "function" && superClass !== null) { throw new TypeError("Super expression must either be null or a function, not " + typeof superClass); } subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } }); if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass; }

var ANIMATION_STATE_CLASSES = {
  animating: 'rah-animating',
  animatingUp: 'rah-animating--up',
  animatingDown: 'rah-animating--down',
  animatingToHeightZero: 'rah-animating--to-height-zero',
  animatingToHeightAuto: 'rah-animating--to-height-auto',
  animatingToHeightSpecific: 'rah-animating--to-height-specific',
  static: 'rah-static',
  staticHeightZero: 'rah-static--height-zero',
  staticHeightAuto: 'rah-static--height-auto',
  staticHeightSpecific: 'rah-static--height-specific'
};

var PROPS_TO_OMIT = ['animateOpacity', 'animationStateClasses', 'applyInlineTransitions', 'children', 'contentClassName', 'delay', 'duration', 'easing', 'height', 'onAnimationEnd', 'onAnimationStart'];

function omit(obj) {
  for (var _len = arguments.length, keys = Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
    keys[_key - 1] = arguments[_key];
  }

  if (!keys.length) {
    return obj;
  }

  var res = {};
  var objectKeys = Object.keys(obj);

  for (var i = 0; i < objectKeys.length; i++) {
    var key = objectKeys[i];

    if (keys.indexOf(key) === -1) {
      res[key] = obj[key];
    }
  }

  return res;
}

// Start animation helper using nested requestAnimationFrames
function startAnimationHelper(callback) {
  var requestAnimationFrameIDs = [];

  requestAnimationFrameIDs[0] = requestAnimationFrame(function () {
    requestAnimationFrameIDs[1] = requestAnimationFrame(function () {
      callback();
    });
  });

  return requestAnimationFrameIDs;
}

function cancelAnimationFrames(requestAnimationFrameIDs) {
  requestAnimationFrameIDs.forEach(function (id) {
    return cancelAnimationFrame(id);
  });
}

function isNumber(n) {
  return !isNaN(parseFloat(n)) && isFinite(n);
}

function isPercentage(height) {
  // Percentage height
  return typeof height === 'string' && height.search('%') === height.length - 1 && isNumber(height.substr(0, height.length - 1));
}

function runCallback(callback, params) {
  if (callback && typeof callback === 'function') {
    callback(params);
  }
}

var AnimateHeight = function (_React$Component) {
  _inherits(AnimateHeight, _React$Component);

  function AnimateHeight(props) {
    _classCallCheck(this, AnimateHeight);

    var _this = _possibleConstructorReturn(this, (AnimateHeight.__proto__ || Object.getPrototypeOf(AnimateHeight)).call(this, props));

    _this.animationFrameIDs = [];

    var height = 'auto';
    var overflow = 'visible';

    if (isNumber(props.height)) {
      // If value is string "0" make sure we convert it to number 0
      height = props.height < 0 || props.height === '0' ? 0 : props.height;
      overflow = 'hidden';
    } else if (isPercentage(props.height)) {
      // If value is string "0%" make sure we convert it to number 0
      height = props.height === '0%' ? 0 : props.height;
      overflow = 'hidden';
    }

    _this.animationStateClasses = _extends({}, ANIMATION_STATE_CLASSES, props.animationStateClasses);

    var animationStateClasses = _this.getStaticStateClasses(height);

    var isBrowser = typeof window !== 'undefined';

    if (isBrowser && window.matchMedia) {
      _this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion)').matches;
    }

    _this.state = {
      animationStateClasses: animationStateClasses,
      height: height,
      overflow: overflow,
      shouldUseTransitions: false
    };
    return _this;
  }

  _createClass(AnimateHeight, [{
    key: 'componentDidMount',
    value: function componentDidMount() {
      var height = this.state.height;

      // Hide content if height is 0 (to prevent tabbing into it)
      // Check for contentElement is added cause this would fail in tests (react-test-renderer)
      // Read more here: https://github.com/Stanko/react-animate-height/issues/17

      if (this.contentElement && this.contentElement.style) {
        this.hideContent(height);
      }
    }
  }, {
    key: 'componentDidUpdate',
    value: function componentDidUpdate(prevProps, prevState) {
      var _this2 = this;

      var _props = this.props,
          height = _props.height,
          onAnimationEnd = _props.onAnimationEnd,
          onAnimationStart = _props.onAnimationStart;

      var _getTimings = this.getTimings(),
          duration = _getTimings.duration,
          delay = _getTimings.delay;

      // Check if 'height' prop has changed


      if (this.contentElement && height !== prevProps.height) {
        var _cx;

        // Remove display: none from the content div
        // if it was hidden to prevent tabbing into it
        this.showContent(prevState.height);

        // Cache content height
        this.contentElement.style.overflow = 'hidden';
        var contentHeight = this.contentElement.offsetHeight;
        this.contentElement.style.overflow = '';

        // set total animation time
        var totalDuration = duration + delay;

        var newHeight = null;
        var timeoutState = {
          height: null, // it will be always set to either 'auto' or specific number
          overflow: 'hidden'
        };
        var isCurrentHeightAuto = prevState.height === 'auto';

        if (isNumber(height)) {
          // If value is string "0" make sure we convert it to number 0
          newHeight = height < 0 || height === '0' ? 0 : height;
          timeoutState.height = newHeight;
        } else if (isPercentage(height)) {
          // If value is string "0%" make sure we convert it to number 0
          newHeight = height === '0%' ? 0 : height;
          timeoutState.height = newHeight;
        } else {
          // If not, animate to content height
          // and then reset to auto
          newHeight = contentHeight; // TODO solve contentHeight = 0
          timeoutState.height = 'auto';
          timeoutState.overflow = null;
        }

        if (isCurrentHeightAuto) {
          // This is the height to be animated to
          timeoutState.height = newHeight;

          // If previous height was 'auto'
          // set starting height explicitly to be able to use transition
          newHeight = contentHeight;
        }

        // Animation classes
        var animationStateClasses = (0, _classnames2.default)((_cx = {}, _defineProperty(_cx, this.animationStateClasses.animating, true), _defineProperty(_cx, this.animationStateClasses.animatingUp, prevProps.height === 'auto' || height < prevProps.height), _defineProperty(_cx, this.animationStateClasses.animatingDown, height === 'auto' || height > prevProps.height), _defineProperty(_cx, this.animationStateClasses.animatingToHeightZero, timeoutState.height === 0), _defineProperty(_cx, this.animationStateClasses.animatingToHeightAuto, timeoutState.height === 'auto'), _defineProperty(_cx, this.animationStateClasses.animatingToHeightSpecific, timeoutState.height > 0), _cx));

        // Animation classes to be put after animation is complete
        var timeoutAnimationStateClasses = this.getStaticStateClasses(timeoutState.height);

        // Set starting height and animating classes
        // We are safe to call set state as it will not trigger infinite loop
        // because of the "height !== prevProps.height" check
        this.setState({ // eslint-disable-line react/no-did-update-set-state
          animationStateClasses: animationStateClasses,
          height: newHeight,
          overflow: 'hidden',
          // When animating from 'auto' we first need to set fixed height
          // that change should be animated
          shouldUseTransitions: !isCurrentHeightAuto
        });

        // Clear timeouts
        clearTimeout(this.timeoutID);
        clearTimeout(this.animationClassesTimeoutID);

        if (isCurrentHeightAuto) {
          // When animating from 'auto' we use a short timeout to start animation
          // after setting fixed height above
          timeoutState.shouldUseTransitions = true;

          cancelAnimationFrames(this.animationFrameIDs);
          this.animationFrameIDs = startAnimationHelper(function () {
            _this2.setState(timeoutState);

            // ANIMATION STARTS, run a callback if it exists
            runCallback(onAnimationStart, { newHeight: timeoutState.height });
          });

          // Set static classes and remove transitions when animation ends
          this.animationClassesTimeoutID = setTimeout(function () {
            _this2.setState({
              animationStateClasses: timeoutAnimationStateClasses,
              shouldUseTransitions: false
            });

            // ANIMATION ENDS
            // Hide content if height is 0 (to prevent tabbing into it)
            _this2.hideContent(timeoutState.height);
            // Run a callback if it exists
            runCallback(onAnimationEnd, { newHeight: timeoutState.height });
          }, totalDuration);
        } else {
          // ANIMATION STARTS, run a callback if it exists
          runCallback(onAnimationStart, { newHeight: newHeight });

          // Set end height, classes and remove transitions when animation is complete
          this.timeoutID = setTimeout(function () {
            timeoutState.animationStateClasses = timeoutAnimationStateClasses;
            timeoutState.shouldUseTransitions = false;

            _this2.setState(timeoutState);

            // ANIMATION ENDS
            // If height is auto, don't hide the content
            // (case when element is empty, therefore height is 0)
            if (height !== 'auto') {
              // Hide content if height is 0 (to prevent tabbing into it)
              _this2.hideContent(newHeight); // TODO solve newHeight = 0
            }
            // Run a callback if it exists
            runCallback(onAnimationEnd, { newHeight: newHeight });
          }, totalDuration);
        }
      }
    }
  }, {
    key: 'componentWillUnmount',
    value: function componentWillUnmount() {
      cancelAnimationFrames(this.animationFrameIDs);

      clearTimeout(this.timeoutID);
      clearTimeout(this.animationClassesTimeoutID);

      this.timeoutID = null;
    }
  }, {
    key: 'getTimings',
    value: function getTimings() {
      if (this.prefersReducedMotion) {
        return {
          delay: 0,
          duration: 0
        };
      }

      var _props2 = this.props,
          delay = _props2.delay,
          duration = _props2.duration;


      return {
        delay: delay,
        duration: duration
      };
    }
  }, {
    key: 'showContent',
    value: function showContent(height) {
      if (height === 0) {
        this.contentElement.style.display = '';
      }
    }
  }, {
    key: 'hideContent',
    value: function hideContent(newHeight) {
      if (newHeight === 0) {
        this.contentElement.style.display = 'none';
      }
    }
  }, {
    key: 'getStaticStateClasses',
    value: function getStaticStateClasses(height) {
      var _cx2;

      return (0, _classnames2.default)((_cx2 = {}, _defineProperty(_cx2, this.animationStateClasses.static, true), _defineProperty(_cx2, this.animationStateClasses.staticHeightZero, height === 0), _defineProperty(_cx2, this.animationStateClasses.staticHeightSpecific, height > 0), _defineProperty(_cx2, this.animationStateClasses.staticHeightAuto, height === 'auto'), _cx2));
    }
  }, {
    key: 'render',
    value: function render() {
      var _cx3,
          _this3 = this;

      var _props3 = this.props,
          animateOpacity = _props3.animateOpacity,
          applyInlineTransitions = _props3.applyInlineTransitions,
          children = _props3.children,
          className = _props3.className,
          contentClassName = _props3.contentClassName,
          easing = _props3.easing,
          id = _props3.id,
          style = _props3.style;
      var _state = this.state,
          height = _state.height,
          overflow = _state.overflow,
          animationStateClasses = _state.animationStateClasses,
          shouldUseTransitions = _state.shouldUseTransitions;

      var _getTimings2 = this.getTimings(),
          duration = _getTimings2.duration,
          delay = _getTimings2.delay;

      var componentStyle = _extends({}, style, {
        height: height,
        overflow: overflow || style.overflow
      });

      if (shouldUseTransitions && applyInlineTransitions) {
        componentStyle.transition = 'height ' + duration + 'ms ' + easing + ' ' + delay + 'ms';

        // Include transition passed through styles
        if (style.transition) {
          componentStyle.transition = style.transition + ', ' + componentStyle.transition;
        }

        // Add webkit vendor prefix still used by opera, blackberry...
        componentStyle.WebkitTransition = componentStyle.transition;
      }

      var contentStyle = {};

      if (animateOpacity) {
        contentStyle.transition = 'opacity ' + duration + 'ms ' + easing + ' ' + delay + 'ms';
        // Add webkit vendor prefix still used by opera, blackberry...
        contentStyle.WebkitTransition = contentStyle.transition;

        if (height === 0) {
          contentStyle.opacity = 0;
        }
      }

      var componentClasses = (0, _classnames2.default)((_cx3 = {}, _defineProperty(_cx3, animationStateClasses, true), _defineProperty(_cx3, className, className), _cx3));

      // Check if user passed aria-hidden prop
      var hasAriaHiddenProp = typeof this.props['aria-hidden'] !== 'undefined';
      var ariaHidden = hasAriaHiddenProp ? this.props['aria-hidden'] : height === 0;

      return _react2.default.createElement(
        'div',
        _extends({}, omit.apply(undefined, [this.props].concat(PROPS_TO_OMIT)), {
          'aria-hidden': ariaHidden,
          className: componentClasses,
          id: id,
          style: componentStyle
        }),
        _react2.default.createElement(
          'div',
          {
            className: contentClassName,
            style: contentStyle,
            ref: function ref(el) {
              return _this3.contentElement = el;
            }
          },
          children
        )
      );
    }
  }]);

  return AnimateHeight;
}(_react2.default.Component);

var heightPropType = function heightPropType(props, propName, componentName) {
  var value = props[propName];

  if (typeof value === 'number' && value >= 0 || isPercentage(value) || value === 'auto') {
    return null;
  }

  return new TypeError('value "' + value + '" of type "' + (typeof value === 'undefined' ? 'undefined' : _typeof(value)) + '" is invalid type for ' + propName + ' in ' + componentName + '. ' + 'It needs to be a positive number, string "auto" or percentage string (e.g. "15%").');
};

AnimateHeight.propTypes = {
  'aria-hidden': _propTypes2.default.bool,
  animateOpacity: _propTypes2.default.bool,
  animationStateClasses: _propTypes2.default.object,
  applyInlineTransitions: _propTypes2.default.bool,
  children: _propTypes2.default.any.isRequired,
  className: _propTypes2.default.string,
  contentClassName: _propTypes2.default.string,
  delay: _propTypes2.default.number,
  duration: _propTypes2.default.number,
  easing: _propTypes2.default.string,
  height: heightPropType,
  id: _propTypes2.default.string,
  onAnimationEnd: _propTypes2.default.func,
  onAnimationStart: _propTypes2.default.func,
  style: _propTypes2.default.object
};

AnimateHeight.defaultProps = {
  animateOpacity: false,
  animationStateClasses: ANIMATION_STATE_CLASSES,
  applyInlineTransitions: true,
  duration: 250,
  delay: 0,
  easing: 'ease',
  style: {}
};

exports["default"] = AnimateHeight;

/***/ }),

/***/ "./node_modules/@shopify/polaris-icons/dist/icons/EnableSelectionMinor.svg.mjs":
/*!*************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris-icons/dist/icons/EnableSelectionMinor.svg.mjs ***!
  \*************************************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "S": () => (/* binding */ SvgEnableSelectionMinor)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");


var SvgEnableSelectionMinor = function SvgEnableSelectionMinor(props) {
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("svg", Object.assign({
    viewBox: "0 0 20 20"
  }, props), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("path", {
    fillRule: "evenodd",
    d: "M4.5 3a1.5 1.5 0 0 0-1.5 1.5v11a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5v-11a1.5 1.5 0 0 0-1.5-1.5h-11zm9.207 5.707a1 1 0 0 0-1.414-1.414l-3.293 3.293-1.293-1.293a1 1 0 0 0-1.414 1.414l2 2a1 1 0 0 0 1.414 0l4-4z"
  }));
};




/***/ })

}]);