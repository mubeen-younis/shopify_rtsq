"use strict";
(self["webpackChunk"] = self["webpackChunk"] || []).push([["resources_js_src_components_Pages_Locations_js"],{

/***/ "./node_modules/@shopify/polaris/dist/esm/components/BulkActions/BulkActions.js":
/*!**************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/BulkActions/BulkActions.js ***!
  \**************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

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

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
const img = "data:image/svg+xml,%3csvg width='60' height='60' fill='none' xmlns='http://www.w3.org/2000/svg'%3e%3cpath fill-rule='evenodd' clip-rule='evenodd' d='M41.87 24a17.87 17.87 0 11-35.74 0 17.87 17.87 0 0135.74 0zm-3.15 18.96a24 24 0 114.24-4.24L59.04 54.8a3 3 0 11-4.24 4.24L38.72 42.96z' fill='%238C9196'/%3e%3c/svg%3e";

/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (img);


/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/ResourceItem/ResourceItem.js":
/*!****************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/ResourceItem/ResourceItem.js ***!
  \****************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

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

/***/ "./node_modules/@shopify/polaris/dist/esm/utilities/clamp.js":
/*!*******************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/utilities/clamp.js ***!
  \*******************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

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

/***/ "./resources/js/src/Hooks/useFocus.js":
/*!********************************************!*\
  !*** ./resources/js/src/Hooks/useFocus.js ***!
  \********************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");

var useFocus = function useFocus() {
  var htmlElRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  var setFocus = function setFocus() {
    htmlElRef.current && htmlElRef.current.focus();
  };
  return [htmlElRef, setFocus];
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (useFocus);

/***/ }),

/***/ "./resources/js/src/components/LocationForm.js":
/*!*****************************************************!*\
  !*** ./resources/js/src/components/LocationForm.js ***!
  \*****************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Tooltip/Tooltip.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Modal/Modal.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Form/Form.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Layout/Layout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Select/Select.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Checkbox/Checkbox.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Stack/Stack.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Tag/Tag.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Spinner/Spinner.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _utils_ModalComponent__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../utils/ModalComponent */ "./resources/js/src/utils/ModalComponent.js");
/* harmony import */ var _Hooks_useFocus__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../Hooks/useFocus */ "./resources/js/src/Hooks/useFocus.js");
/* harmony import */ var _utils_helper__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../utils/helper */ "./resources/js/src/utils/helper.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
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









var sp_tool_tip = /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("p", {
  children: ["Suppress other rates", ' ', /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Tooltip, {
    preferredPosition: "mostSpace",
    content: "This setting only supresses rates that would otherwise be returned by this app.",
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Button, {
      plain: true,
      children: " [ ? ]"
    })
  })]
});
var LocationForm = function LocationForm(props) {
  var _locationDetail$insto, _locationDetail$insto2, _locationDetail$insto3, _locationDetail$local, _locationDetail$local2, _locationDetail$local3;
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState2 = _slicedToArray(_useState, 2),
    isTag = _useState2[0],
    setIsTag = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState4 = _slicedToArray(_useState3, 2),
    ldTag = _useState4[0],
    setldTag = _useState4[1];
  var _useFocus = (0,_Hooks_useFocus__WEBPACK_IMPORTED_MODULE_4__["default"])(),
    _useFocus2 = _slicedToArray(_useFocus, 2),
    isInputRef = _useFocus2[0],
    setIsInputFocus = _useFocus2[1];
  var _useFocus3 = (0,_Hooks_useFocus__WEBPACK_IMPORTED_MODULE_4__["default"])(),
    _useFocus4 = _slicedToArray(_useFocus3, 2),
    ldInputRef = _useFocus4[0],
    setLdInputFocus = _useFocus4[1];
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useDispatch)();
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    alertMessageType = _useSelector.alertMessageType;
  var locationDetail = props.locationDetail,
    setLocationDetail = props.setLocationDetail,
    city = props.city,
    setCity = props.setCity,
    handleChange = props.handleChange,
    handleSubmit = props.handleSubmit,
    getGoogleLocation = props.getGoogleLocation;
  var addTag = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (setValue, val, field) {
    var _locationDetail$field;
    var enterKey = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : false;
    setValue(val);
    var code = val.substring(0, enterKey ? val.length : val.length - 1);
    if ((_locationDetail$field = locationDetail[field]['postalCodes']) !== null && _locationDetail$field !== void 0 && _locationDetail$field.includes(code)) {
      dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_2__.dispatchAlert)(true, 'Duplicate postal code', 'error'));
      return;
    }
    if (val.includes(',') || enterKey) {
      setLocationDetail(function (prevDetail) {
        return _objectSpread(_objectSpread({}, prevDetail), {}, _defineProperty({}, field, _objectSpread(_objectSpread({}, prevDetail[field]), {}, {
          postalCodes: [].concat(_toConsumableArray(locationDetail[field]['postalCodes']), [code])
        })));
      });
      setValue('');
    }
  }, [dispatch, locationDetail, setLocationDetail]);
  var removeTag = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (code, field_name) {
    return function () {
      setLocationDetail(function (prevState) {
        var _prevState$field_name, _prevState$field_name2;
        return _objectSpread(_objectSpread({}, prevState), {}, _defineProperty({}, field_name, _objectSpread(_objectSpread({}, prevState[field_name]), {}, {
          postalCodes: (_prevState$field_name = prevState[field_name]) === null || _prevState$field_name === void 0 ? void 0 : (_prevState$field_name2 = _prevState$field_name.postalCodes) === null || _prevState$field_name2 === void 0 ? void 0 : _prevState$field_name2.filter(function (p_code) {
            return p_code !== code;
          })
        })));
      });
    };
  }, [setLocationDetail]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("div", {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_utils_ModalComponent__WEBPACK_IMPORTED_MODULE_3__["default"], {
      title: "Location",
      large: true,
      footer: false,
      type: "LOCATION_MODAL",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Modal.Section, {
        children: locationDetail !== null ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.Form, {
          preventDefault: true,
          onSubmit: handleSubmit,
          noValidate: false,
          implicitSubmit: false,
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Layout, {
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Layout.AnnotatedSection, {
              title: locationDetail.location_type === 1 ? 'Warehouse' : 'Dropship',
              description: "Shopify and your customers will use this information to contact you.",
              children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.FormLayout, {
                children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.TextField, {
                  label: "Nickname",
                  value: locationDetail.nickname,
                  onChange: function onChange(value) {
                    return handleChange(value, 'nickname');
                  },
                  autoFocus: true
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.TextField, {
                  label: "Address",
                  value: locationDetail.address,
                  onChange: function onChange(value) {
                    return handleChange(value, 'address');
                  }
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.TextField, {
                  label: "Apartment",
                  value: locationDetail.apartment,
                  onChange: function onChange(value) {
                    return handleChange(value, 'apartment');
                  }
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.TextField, {
                  label: "Postal Code"
                  // type='number'
                  ,
                  id: "zip_code",
                  value: locationDetail.zip_code,
                  onChange: function onChange(value) {
                    handleChange(value, 'zip_code');
                    getGoogleLocation(value);
                  }
                }), Array.isArray(locationDetail === null || locationDetail === void 0 ? void 0 : locationDetail.city) ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Select, {
                  options: locationDetail.city,
                  value: city !== null && city !== void 0 ? city : locationDetail.city[0],
                  onChange: function onChange(option) {
                    return setCity(option);
                  },
                  label: "City"
                }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.TextField, {
                  label: "City",
                  value: locationDetail.city,
                  onChange: function onChange(val) {
                    handleChange(val, 'city');
                    setCity('');
                  }
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.TextField, {
                  label: "State",
                  maxLength: 2,
                  value: locationDetail.state,
                  onChange: function onChange(val) {
                    return handleChange(val, 'state');
                  }
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.TextField, {
                  label: "Country",
                  maxLength: 2,
                  value: locationDetail.country,
                  onChange: function onChange(val) {
                    return handleChange(val, 'country');
                  }
                })]
              })
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Layout.AnnotatedSection, {
              title: "In-store pick up",
              description: "Shopify and your customers will use this information to contact you.",
              children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.FormLayout, {
                children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_15__.Checkbox, {
                  label: "Enable in-store pick up",
                  checked: locationDetail.instore_pickup,
                  onChange: function onChange(val) {
                    return handleChange(val, 'instore_pickup');
                  }
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.TextField, {
                  label: "Offer if address is within (miles)",
                  type: "text",
                  maxLength: 6,
                  min: 1,
                  value: locationDetail.instore_pickup_data.miles,
                  onChange: function onChange(val) {
                    if (val.length < 7 && (0,_utils_helper__WEBPACK_IMPORTED_MODULE_5__.nonNegaiveValue)(val)) {
                      setLocationDetail(_objectSpread(_objectSpread({}, locationDetail), {}, {
                        instore_pickup_data: _objectSpread(_objectSpread({}, locationDetail.instore_pickup_data), {}, {
                          miles: val
                        })
                      }));
                    }
                  }
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("p", {
                  style: {
                    fontSize: '1.4rem',
                    marginBottom: '-4px'
                  },
                  children: "Offer if postal code matches"
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("div", {
                  style: {
                    borderRadius: '5px'
                  },
                  className: "postal_codes",
                  onClick: setIsInputFocus,
                  children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("div", {
                    style: {
                      display: 'flex',
                      flexDirection: 'column',
                      border: '1px solid #ccc',
                      margin: '1px',
                      padding: '7px 8px',
                      borderRadius: '5px',
                      backgroundColor: 'white'
                    },
                    children: [(locationDetail === null || locationDetail === void 0 ? void 0 : (_locationDetail$insto = locationDetail.instore_pickup_data.postalCodes) === null || _locationDetail$insto === void 0 ? void 0 : _locationDetail$insto.length) > 0 && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_16__.Stack, {
                      spacing: "tight",
                      children: locationDetail.instore_pickup_data.postalCodes.map(function (code) {
                        return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_17__.Tag, {
                          onRemove: removeTag(code, 'instore_pickup_data'),
                          children: code
                        }, code);
                      })
                    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_16__.Stack, {
                      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_16__.Stack.Item, {
                        fill: true,
                        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("input", {
                          type: "text",
                          placeholder: "Separate options with comma",
                          value: isTag,
                          ref: isInputRef,
                          maxLength: 7,
                          onChange: function onChange(e) {
                            addTag(setIsTag, e.currentTarget.value, 'instore_pickup_data');
                          },
                          onKeyPress: function onKeyPress(e) {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addTag(setIsTag, e.currentTarget.value, 'instore_pickup_data', true);
                            }
                          },
                          onBlur: function onBlur() {
                            if (isTag.length) {
                              addTag(setIsTag, isTag, 'instore_pickup_data', true);
                            }
                          },
                          style: {
                            width: '100%',
                            border: 'none',
                            fontSize: '1.4rem',
                            marginTop: (locationDetail === null || locationDetail === void 0 ? void 0 : (_locationDetail$insto2 = locationDetail.instore_pickup_data) === null || _locationDetail$insto2 === void 0 ? void 0 : (_locationDetail$insto3 = _locationDetail$insto2.postalCodes) === null || _locationDetail$insto3 === void 0 ? void 0 : _locationDetail$insto3.length) > 0 ? '5px' : 0,
                            outline: 'none'
                          }
                        })
                      })
                    })]
                  })
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.TextField, {
                  label: "Checkout description",
                  value: locationDetail.instore_pickup_data.checkout_description,
                  onChange: function onChange(val) {
                    return setLocationDetail(_objectSpread(_objectSpread({}, locationDetail), {}, {
                      instore_pickup_data: _objectSpread(_objectSpread({}, locationDetail.instore_pickup_data), {}, {
                        checkout_description: val
                      })
                    }));
                  }
                })]
              })
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Layout.AnnotatedSection, {
              title: "Local Delivery",
              description: "Shopify and your customers will use this information to contact you.",
              children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.FormLayout, {
                children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_15__.Checkbox, {
                  label: "Enable local delivery",
                  checked: locationDetail.local_delivery,
                  onChange: function onChange(val) {
                    return handleChange(val, 'local_delivery');
                  }
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.TextField, {
                  label: "Offer if address is within (miles):",
                  type: "text",
                  maxLength: 6,
                  value: locationDetail.local_delivery_data.miles,
                  onChange: function onChange(val) {
                    if (val.length < 7 && (0,_utils_helper__WEBPACK_IMPORTED_MODULE_5__.nonNegaiveValue)(val)) {
                      setLocationDetail(_objectSpread(_objectSpread({}, locationDetail), {}, {
                        local_delivery_data: _objectSpread(_objectSpread({}, locationDetail.local_delivery_data), {}, {
                          miles: val
                        })
                      }));
                    }
                  }
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("p", {
                  style: {
                    fontSize: '1.4rem',
                    marginBottom: '-4px'
                  },
                  children: "Offer if postal code matches"
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("div", {
                  style: {
                    borderRadius: '6px'
                  },
                  className: "postal_codes",
                  onClick: setLdInputFocus,
                  children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("div", {
                    style: {
                      display: 'flex',
                      flexDirection: 'column',
                      border: '1px solid #ccc',
                      margin: '1px',
                      padding: '7px 8px',
                      borderRadius: '6px',
                      backgroundColor: 'white'
                    },
                    children: [(locationDetail === null || locationDetail === void 0 ? void 0 : (_locationDetail$local = locationDetail.local_delivery_data.postalCodes) === null || _locationDetail$local === void 0 ? void 0 : _locationDetail$local.length) > 0 && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_16__.Stack, {
                      spacing: "tight",
                      children: locationDetail.local_delivery_data.postalCodes.map(function (code) {
                        return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_17__.Tag, {
                          onRemove: removeTag(code, 'local_delivery_data'),
                          children: code
                        }, code);
                      })
                    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_16__.Stack, {
                      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_16__.Stack.Item, {
                        fill: true,
                        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("input", {
                          type: "text",
                          placeholder: "Separate options with comma",
                          value: ldTag,
                          ref: ldInputRef,
                          maxLength: 7,
                          onChange: function onChange(e) {
                            addTag(setldTag, e.currentTarget.value, 'local_delivery_data');
                          },
                          onKeyPress: function onKeyPress(e) {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addTag(setldTag, e.currentTarget.value, 'local_delivery_data', true);
                            }
                          },
                          onBlur: function onBlur() {
                            if (ldTag.length) {
                              addTag(setldTag, ldTag, 'local_delivery_data', true);
                            }
                          },
                          style: {
                            width: '100%',
                            border: 'none',
                            fontSize: '1.4rem',
                            marginTop: (locationDetail === null || locationDetail === void 0 ? void 0 : (_locationDetail$local2 = locationDetail.local_delivery_data) === null || _locationDetail$local2 === void 0 ? void 0 : (_locationDetail$local3 = _locationDetail$local2.postalCodes) === null || _locationDetail$local3 === void 0 ? void 0 : _locationDetail$local3.length) > 0 ? '5px' : 0,
                            outline: 'none'
                          }
                        })
                      })
                    })]
                  })
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.TextField, {
                  label: "Checkout description",
                  value: locationDetail.local_delivery_data.checkout_description,
                  onChange: function onChange(val) {
                    return setLocationDetail(_objectSpread(_objectSpread({}, locationDetail), {}, {
                      local_delivery_data: _objectSpread(_objectSpread({}, locationDetail.local_delivery_data), {}, {
                        checkout_description: val
                      })
                    }));
                  }
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.TextField, {
                  label: "Local delivery fee",
                  type: "text",
                  min: 0,
                  pattern: "[0-9+.?(0-9){2}?]+$",
                  value: locationDetail.local_delivery_data.local_delivery_fee,
                  onChange: function onChange(val) {
                    if (val.length < 8 && (0,_utils_helper__WEBPACK_IMPORTED_MODULE_5__.nonNegaiveValue)(val)) {
                      setLocationDetail(_objectSpread(_objectSpread({}, locationDetail), {}, {
                        local_delivery_data: _objectSpread(_objectSpread({}, locationDetail.local_delivery_data), {}, {
                          local_delivery_fee: val
                        })
                      }));
                    }
                  }
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_15__.Checkbox, {
                  label: sp_tool_tip,
                  checked: locationDetail.suppress_rates,
                  onChange: function onChange(val) {
                    return handleChange(val, 'suppress_rates');
                  }
                })]
              })
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("div", {
              style: {
                display: 'flex',
                justifyContent: 'flex-end',
                marginTop: '10px',
                width: '100%'
              },
              children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("div", {
                style: {
                  marginRight: '10px'
                },
                children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Button, {
                  primary: true,
                  onClick: function onClick() {
                    return dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_2__.toggleModalDisplay)(false, ''));
                  },
                  children: "Cancel"
                })
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("div", {
                children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Button, {
                  submit: true,
                  primary: true,
                  loading: alertMessageType === 'loading',
                  children: "Save Settings"
                })
              })]
            })]
          })
        }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("div", {
          style: {
            textAlign: 'center'
          },
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_18__.Spinner, {})
        })
      })
    })
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (LocationForm);

/***/ }),

/***/ "./resources/js/src/components/LocationModals.js":
/*!*******************************************************!*\
  !*** ./resources/js/src/components/LocationModals.js ***!
  \*******************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Modal/Modal.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _utils_ModalComponent__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../utils/ModalComponent */ "./resources/js/src/utils/ModalComponent.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");








var LocationModals = function LocationModals() {
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useDispatch)();
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    shopOrigin = _useSelector.shopOrigin,
    alertMessageType = _useSelector.alertMessageType,
    alertMessage = _useSelector.alertMessage,
    modal = _useSelector.modal,
    locationId = _useSelector.locationId;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_utils_ModalComponent__WEBPACK_IMPORTED_MODULE_3__["default"], {
      title: "Warning",
      open: modal.open && modal.type === 'DROPSHIP_DELETE',
      primaryAction: {
        content: 'OK',
        onAction: function onAction() {
          dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_2__.deleteLocation)(locationId, shopOrigin));
        },
        loading: alertMessageType === 'loading'
      },
      type: "DROPSHIP_DELETE",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.Modal.Section, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("p", {
          style: {
            fontSize: '1.1em'
          },
          children: alertMessage
        })
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_utils_ModalComponent__WEBPACK_IMPORTED_MODULE_3__["default"], {
      title: "Delete location",
      open: modal.open && modal.type === 'CONFIRM_DELETE',
      primaryAction: {
        content: 'Confirm',
        onAction: function onAction() {
          dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_2__.deleteLocation)(locationId, shopOrigin));
        },
        loading: alertMessageType === 'loading'
      },
      secondaryActions: [{
        content: 'Cancel',
        onAction: function onAction() {
          return dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_2__.toggleModalDisplay)(false, ''));
        }
      }],
      type: "CONFIRM_DELETE",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.Modal.Section, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("h3", {
          children: "Please confirm to delete location?"
        })
      })
    })]
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (LocationModals);

/***/ }),

/***/ "./resources/js/src/components/Pages/Locations.js":
/*!********************************************************!*\
  !*** ./resources/js/src/components/Pages/Locations.js ***!
  \********************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Page/Page.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Loading/Loading.js");
/* harmony import */ var _components_PageSkeleton__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../components/PageSkeleton */ "./resources/js/src/components/PageSkeleton.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _components_Table__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../components/Table */ "./resources/js/src/components/Table.js");
/* harmony import */ var _components_LocationForm__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../components/LocationForm */ "./resources/js/src/components/LocationForm.js");
/* harmony import */ var _index__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../index */ "./resources/js/src/index.js");
/* harmony import */ var _components_LocationModals__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../../components/LocationModals */ "./resources/js/src/components/LocationModals.js");
/* harmony import */ var _Constants_states__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../../Constants/states */ "./resources/js/src/Constants/states.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function _regeneratorRuntime() { "use strict"; /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/facebook/regenerator/blob/main/LICENSE */ _regeneratorRuntime = function _regeneratorRuntime() { return exports; }; var exports = {}, Op = Object.prototype, hasOwn = Op.hasOwnProperty, defineProperty = Object.defineProperty || function (obj, key, desc) { obj[key] = desc.value; }, $Symbol = "function" == typeof Symbol ? Symbol : {}, iteratorSymbol = $Symbol.iterator || "@@iterator", asyncIteratorSymbol = $Symbol.asyncIterator || "@@asyncIterator", toStringTagSymbol = $Symbol.toStringTag || "@@toStringTag"; function define(obj, key, value) { return Object.defineProperty(obj, key, { value: value, enumerable: !0, configurable: !0, writable: !0 }), obj[key]; } try { define({}, ""); } catch (err) { define = function define(obj, key, value) { return obj[key] = value; }; } function wrap(innerFn, outerFn, self, tryLocsList) { var protoGenerator = outerFn && outerFn.prototype instanceof Generator ? outerFn : Generator, generator = Object.create(protoGenerator.prototype), context = new Context(tryLocsList || []); return defineProperty(generator, "_invoke", { value: makeInvokeMethod(innerFn, self, context) }), generator; } function tryCatch(fn, obj, arg) { try { return { type: "normal", arg: fn.call(obj, arg) }; } catch (err) { return { type: "throw", arg: err }; } } exports.wrap = wrap; var ContinueSentinel = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} var IteratorPrototype = {}; define(IteratorPrototype, iteratorSymbol, function () { return this; }); var getProto = Object.getPrototypeOf, NativeIteratorPrototype = getProto && getProto(getProto(values([]))); NativeIteratorPrototype && NativeIteratorPrototype !== Op && hasOwn.call(NativeIteratorPrototype, iteratorSymbol) && (IteratorPrototype = NativeIteratorPrototype); var Gp = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(IteratorPrototype); function defineIteratorMethods(prototype) { ["next", "throw", "return"].forEach(function (method) { define(prototype, method, function (arg) { return this._invoke(method, arg); }); }); } function AsyncIterator(generator, PromiseImpl) { function invoke(method, arg, resolve, reject) { var record = tryCatch(generator[method], generator, arg); if ("throw" !== record.type) { var result = record.arg, value = result.value; return value && "object" == _typeof(value) && hasOwn.call(value, "__await") ? PromiseImpl.resolve(value.__await).then(function (value) { invoke("next", value, resolve, reject); }, function (err) { invoke("throw", err, resolve, reject); }) : PromiseImpl.resolve(value).then(function (unwrapped) { result.value = unwrapped, resolve(result); }, function (error) { return invoke("throw", error, resolve, reject); }); } reject(record.arg); } var previousPromise; defineProperty(this, "_invoke", { value: function value(method, arg) { function callInvokeWithMethodAndArg() { return new PromiseImpl(function (resolve, reject) { invoke(method, arg, resolve, reject); }); } return previousPromise = previousPromise ? previousPromise.then(callInvokeWithMethodAndArg, callInvokeWithMethodAndArg) : callInvokeWithMethodAndArg(); } }); } function makeInvokeMethod(innerFn, self, context) { var state = "suspendedStart"; return function (method, arg) { if ("executing" === state) throw new Error("Generator is already running"); if ("completed" === state) { if ("throw" === method) throw arg; return doneResult(); } for (context.method = method, context.arg = arg;;) { var delegate = context.delegate; if (delegate) { var delegateResult = maybeInvokeDelegate(delegate, context); if (delegateResult) { if (delegateResult === ContinueSentinel) continue; return delegateResult; } } if ("next" === context.method) context.sent = context._sent = context.arg;else if ("throw" === context.method) { if ("suspendedStart" === state) throw state = "completed", context.arg; context.dispatchException(context.arg); } else "return" === context.method && context.abrupt("return", context.arg); state = "executing"; var record = tryCatch(innerFn, self, context); if ("normal" === record.type) { if (state = context.done ? "completed" : "suspendedYield", record.arg === ContinueSentinel) continue; return { value: record.arg, done: context.done }; } "throw" === record.type && (state = "completed", context.method = "throw", context.arg = record.arg); } }; } function maybeInvokeDelegate(delegate, context) { var methodName = context.method, method = delegate.iterator[methodName]; if (undefined === method) return context.delegate = null, "throw" === methodName && delegate.iterator["return"] && (context.method = "return", context.arg = undefined, maybeInvokeDelegate(delegate, context), "throw" === context.method) || "return" !== methodName && (context.method = "throw", context.arg = new TypeError("The iterator does not provide a '" + methodName + "' method")), ContinueSentinel; var record = tryCatch(method, delegate.iterator, context.arg); if ("throw" === record.type) return context.method = "throw", context.arg = record.arg, context.delegate = null, ContinueSentinel; var info = record.arg; return info ? info.done ? (context[delegate.resultName] = info.value, context.next = delegate.nextLoc, "return" !== context.method && (context.method = "next", context.arg = undefined), context.delegate = null, ContinueSentinel) : info : (context.method = "throw", context.arg = new TypeError("iterator result is not an object"), context.delegate = null, ContinueSentinel); } function pushTryEntry(locs) { var entry = { tryLoc: locs[0] }; 1 in locs && (entry.catchLoc = locs[1]), 2 in locs && (entry.finallyLoc = locs[2], entry.afterLoc = locs[3]), this.tryEntries.push(entry); } function resetTryEntry(entry) { var record = entry.completion || {}; record.type = "normal", delete record.arg, entry.completion = record; } function Context(tryLocsList) { this.tryEntries = [{ tryLoc: "root" }], tryLocsList.forEach(pushTryEntry, this), this.reset(!0); } function values(iterable) { if (iterable) { var iteratorMethod = iterable[iteratorSymbol]; if (iteratorMethod) return iteratorMethod.call(iterable); if ("function" == typeof iterable.next) return iterable; if (!isNaN(iterable.length)) { var i = -1, next = function next() { for (; ++i < iterable.length;) { if (hasOwn.call(iterable, i)) return next.value = iterable[i], next.done = !1, next; } return next.value = undefined, next.done = !0, next; }; return next.next = next; } } return { next: doneResult }; } function doneResult() { return { value: undefined, done: !0 }; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, defineProperty(Gp, "constructor", { value: GeneratorFunctionPrototype, configurable: !0 }), defineProperty(GeneratorFunctionPrototype, "constructor", { value: GeneratorFunction, configurable: !0 }), GeneratorFunction.displayName = define(GeneratorFunctionPrototype, toStringTagSymbol, "GeneratorFunction"), exports.isGeneratorFunction = function (genFun) { var ctor = "function" == typeof genFun && genFun.constructor; return !!ctor && (ctor === GeneratorFunction || "GeneratorFunction" === (ctor.displayName || ctor.name)); }, exports.mark = function (genFun) { return Object.setPrototypeOf ? Object.setPrototypeOf(genFun, GeneratorFunctionPrototype) : (genFun.__proto__ = GeneratorFunctionPrototype, define(genFun, toStringTagSymbol, "GeneratorFunction")), genFun.prototype = Object.create(Gp), genFun; }, exports.awrap = function (arg) { return { __await: arg }; }, defineIteratorMethods(AsyncIterator.prototype), define(AsyncIterator.prototype, asyncIteratorSymbol, function () { return this; }), exports.AsyncIterator = AsyncIterator, exports.async = function (innerFn, outerFn, self, tryLocsList, PromiseImpl) { void 0 === PromiseImpl && (PromiseImpl = Promise); var iter = new AsyncIterator(wrap(innerFn, outerFn, self, tryLocsList), PromiseImpl); return exports.isGeneratorFunction(outerFn) ? iter : iter.next().then(function (result) { return result.done ? result.value : iter.next(); }); }, defineIteratorMethods(Gp), define(Gp, toStringTagSymbol, "Generator"), define(Gp, iteratorSymbol, function () { return this; }), define(Gp, "toString", function () { return "[object Generator]"; }), exports.keys = function (val) { var object = Object(val), keys = []; for (var key in object) { keys.push(key); } return keys.reverse(), function next() { for (; keys.length;) { var key = keys.pop(); if (key in object) return next.value = key, next.done = !1, next; } return next.done = !0, next; }; }, exports.values = values, Context.prototype = { constructor: Context, reset: function reset(skipTempReset) { if (this.prev = 0, this.next = 0, this.sent = this._sent = undefined, this.done = !1, this.delegate = null, this.method = "next", this.arg = undefined, this.tryEntries.forEach(resetTryEntry), !skipTempReset) for (var name in this) { "t" === name.charAt(0) && hasOwn.call(this, name) && !isNaN(+name.slice(1)) && (this[name] = undefined); } }, stop: function stop() { this.done = !0; var rootRecord = this.tryEntries[0].completion; if ("throw" === rootRecord.type) throw rootRecord.arg; return this.rval; }, dispatchException: function dispatchException(exception) { if (this.done) throw exception; var context = this; function handle(loc, caught) { return record.type = "throw", record.arg = exception, context.next = loc, caught && (context.method = "next", context.arg = undefined), !!caught; } for (var i = this.tryEntries.length - 1; i >= 0; --i) { var entry = this.tryEntries[i], record = entry.completion; if ("root" === entry.tryLoc) return handle("end"); if (entry.tryLoc <= this.prev) { var hasCatch = hasOwn.call(entry, "catchLoc"), hasFinally = hasOwn.call(entry, "finallyLoc"); if (hasCatch && hasFinally) { if (this.prev < entry.catchLoc) return handle(entry.catchLoc, !0); if (this.prev < entry.finallyLoc) return handle(entry.finallyLoc); } else if (hasCatch) { if (this.prev < entry.catchLoc) return handle(entry.catchLoc, !0); } else { if (!hasFinally) throw new Error("try statement without catch or finally"); if (this.prev < entry.finallyLoc) return handle(entry.finallyLoc); } } } }, abrupt: function abrupt(type, arg) { for (var i = this.tryEntries.length - 1; i >= 0; --i) { var entry = this.tryEntries[i]; if (entry.tryLoc <= this.prev && hasOwn.call(entry, "finallyLoc") && this.prev < entry.finallyLoc) { var finallyEntry = entry; break; } } finallyEntry && ("break" === type || "continue" === type) && finallyEntry.tryLoc <= arg && arg <= finallyEntry.finallyLoc && (finallyEntry = null); var record = finallyEntry ? finallyEntry.completion : {}; return record.type = type, record.arg = arg, finallyEntry ? (this.method = "next", this.next = finallyEntry.finallyLoc, ContinueSentinel) : this.complete(record); }, complete: function complete(record, afterLoc) { if ("throw" === record.type) throw record.arg; return "break" === record.type || "continue" === record.type ? this.next = record.arg : "return" === record.type ? (this.rval = this.arg = record.arg, this.method = "return", this.next = "end") : "normal" === record.type && afterLoc && (this.next = afterLoc), ContinueSentinel; }, finish: function finish(finallyLoc) { for (var i = this.tryEntries.length - 1; i >= 0; --i) { var entry = this.tryEntries[i]; if (entry.finallyLoc === finallyLoc) return this.complete(entry.completion, entry.afterLoc), resetTryEntry(entry), ContinueSentinel; } }, "catch": function _catch(tryLoc) { for (var i = this.tryEntries.length - 1; i >= 0; --i) { var entry = this.tryEntries[i]; if (entry.tryLoc === tryLoc) { var record = entry.completion; if ("throw" === record.type) { var thrown = record.arg; resetTryEntry(entry); } return thrown; } } throw new Error("illegal catch attempt"); }, delegateYield: function delegateYield(iterable, resultName, nextLoc) { return this.delegate = { iterator: values(iterable), resultName: resultName, nextLoc: nextLoc }, "next" === this.method && (this.arg = undefined), ContinueSentinel; } }, exports; }
function _toConsumableArray(arr) { return _arrayWithoutHoles(arr) || _iterableToArray(arr) || _unsupportedIterableToArray(arr) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(iter) { if (typeof Symbol !== "undefined" && iter[Symbol.iterator] != null || iter["@@iterator"] != null) return Array.from(iter); }
function _arrayWithoutHoles(arr) { if (Array.isArray(arr)) return _arrayLikeToArray(arr); }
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












var Locations = function Locations() {
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(_Constants_states__WEBPACK_IMPORTED_MODULE_8__["default"].locations),
    _useState2 = _slicedToArray(_useState, 2),
    locationDetail = _useState2[0],
    setLocationDetail = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState4 = _slicedToArray(_useState3, 2),
    getLocationOn = _useState4[0],
    setGetLocationOn = _useState4[1];
  var _useState5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState6 = _slicedToArray(_useState5, 2),
    city = _useState6[0],
    setCity = _useState6[1];
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useDispatch)();
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    shopOrigin = _useSelector.shopOrigin,
    warehouses = _useSelector.warehouses,
    dropships = _useSelector.dropships,
    googleLocationResponse = _useSelector.googleLocationResponse,
    alertMessageType = _useSelector.alertMessageType,
    showAlertMessage = _useSelector.showAlertMessage,
    alertMessage = _useSelector.alertMessage;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (!warehouses || !dropships) {
      dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.getLocations)(shopOrigin));
    }
  }, [dispatch, shopOrigin, warehouses, dropships]);
  var handleChange = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (value, name) {
    setLocationDetail(function (prevState) {
      return _objectSpread(_objectSpread({}, prevState), {}, _defineProperty({}, name, value));
    });
  }, []);
  var getGoogleLocation = function getGoogleLocation(zip_code) {
    if (zip_code.length > 4) {
      dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.getGoogleResponse)(zip_code, shopOrigin));
      setLocationDetail(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), {}, {
          city: '',
          state: '',
          country: ''
        });
      });
      setGetLocationOn(true);
    }
  };
  if (alertMessageType !== 'loading' && googleLocationResponse && getLocationOn) {
    var _googleLocationRespon;
    var _city = '';
    if ((googleLocationResponse === null || googleLocationResponse === void 0 ? void 0 : (_googleLocationRespon = googleLocationResponse.city) === null || _googleLocationRespon === void 0 ? void 0 : _googleLocationRespon.length) > 1) {
      _city = googleLocationResponse.city;
      setCity(googleLocationResponse.city[0]);
    } else {
      _city = googleLocationResponse.city[0];
      setCity('');
    }
    setLocationDetail(_objectSpread(_objectSpread({}, locationDetail), {}, {
      city: _city,
      state: googleLocationResponse.state,
      country: googleLocationResponse.country
    }));
    setGetLocationOn(false);
  }
  if (showAlertMessage && alertMessageType === 'error' && alertMessage.includes('Zero') && getLocationOn) {
    setLocationDetail(_objectSpread(_objectSpread({}, locationDetail), {}, {
      city: '',
      state: '',
      country: ''
    }));
    setGetLocationOn(false);
  }
  var editLocation = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)( /*#__PURE__*/function () {
    var _ref = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee(location_id) {
      var _yield$axios$get, data, _data$data, _instore_pickup_data$, _local_delivery_data$, _data$data$location, nickname, address, apartment, zip_code, _city2, state, country, type, additionals, uuid, _JSON$parse, instore_pickup, instore_pickup_data, local_delivery, local_delivery_data, suppress_rates, is_codes, ld_codes;
      return _regeneratorRuntime().wrap(function _callee$(_context) {
        while (1) {
          switch (_context.prev = _context.next) {
            case 0:
              _context.prev = 0;
              setLocationDetail(null);
              _context.next = 4;
              return _index__WEBPACK_IMPORTED_MODULE_6__["default"].get('/get_location', {
                params: {
                  location_id: location_id,
                  store_url: shopOrigin
                }
              });
            case 4:
              _yield$axios$get = _context.sent;
              data = _yield$axios$get.data;
              if (!data.error) {
                _data$data$location = data === null || data === void 0 ? void 0 : (_data$data = data.data) === null || _data$data === void 0 ? void 0 : _data$data.location, nickname = _data$data$location.nickname, address = _data$data$location.address, apartment = _data$data$location.apartment, zip_code = _data$data$location.zip_code, _city2 = _data$data$location.city, state = _data$data$location.state, country = _data$data$location.country, type = _data$data$location.type, additionals = _data$data$location.additionals, uuid = _data$data$location.uuid;
                _JSON$parse = JSON.parse(additionals), instore_pickup = _JSON$parse.instore_pickup, instore_pickup_data = _JSON$parse.instore_pickup_data, local_delivery = _JSON$parse.local_delivery, local_delivery_data = _JSON$parse.local_delivery_data, suppress_rates = _JSON$parse.suppress_rates;
                is_codes = [], ld_codes = [];
                if ((_instore_pickup_data$ = instore_pickup_data.postalCodes) !== null && _instore_pickup_data$ !== void 0 && _instore_pickup_data$.length) {
                  if (!instore_pickup_data.postalCodes.includes(',')) {
                    is_codes.push(instore_pickup_data.postalCodes);
                  } else {
                    is_codes = _toConsumableArray(instore_pickup_data.postalCodes.split(','));
                  }
                }
                if ((_local_delivery_data$ = local_delivery_data.postalCodes) !== null && _local_delivery_data$ !== void 0 && _local_delivery_data$.length) {
                  if (!local_delivery_data.postalCodes.includes(',')) {
                    ld_codes.push(local_delivery_data.postalCodes);
                  } else {
                    ld_codes = _toConsumableArray(local_delivery_data.postalCodes.split(','));
                  }
                }
                setLocationDetail({
                  nickname: nickname !== null && nickname !== void 0 ? nickname : '',
                  address: address !== null && address !== void 0 ? address : '',
                  apartment: apartment !== null && apartment !== void 0 ? apartment : '',
                  zip_code: zip_code !== null && zip_code !== void 0 ? zip_code : '',
                  city: _city2 !== null && _city2 !== void 0 ? _city2 : '',
                  state: state !== null && state !== void 0 ? state : '',
                  country: country !== null && country !== void 0 ? country : '',
                  location_type: type,
                  instore_pickup: instore_pickup !== null && instore_pickup !== void 0 ? instore_pickup : false,
                  instore_pickup_data: instore_pickup_data ? _objectSpread(_objectSpread({}, instore_pickup_data), {}, {
                    postalCodes: is_codes
                  }) : _Constants_states__WEBPACK_IMPORTED_MODULE_8__["default"].locations.instore_pickup_data,
                  local_delivery: local_delivery !== null && local_delivery !== void 0 ? local_delivery : false,
                  local_delivery_data: local_delivery_data ? _objectSpread(_objectSpread({}, local_delivery_data), {}, {
                    postalCodes: ld_codes
                  }) : _Constants_states__WEBPACK_IMPORTED_MODULE_8__["default"].locations.local_delivery_data,
                  suppress_rates: suppress_rates !== null && suppress_rates !== void 0 ? suppress_rates : false,
                  location_id: uuid,
                  uuid: uuid
                });
              }
              _context.next = 12;
              break;
            case 9:
              _context.prev = 9;
              _context.t0 = _context["catch"](0);
              console.error(_context.t0);
            case 12:
            case "end":
              return _context.stop();
          }
        }
      }, _callee, null, [[0, 9]]);
    }));
    return function (_x2) {
      return _ref.apply(this, arguments);
    };
  }(), [shopOrigin]);
  var dispatchErrors = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (sm, msg, mt) {
    dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(sm, msg, mt));
    setTimeout(function () {
      dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(false, msg, mt));
    }, 3000);
  }, [dispatch]);
  var handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (e) {
    var _locationDetail$insto2, _locationDetail$insto3, _locationDetail$local2, _locationDetail$local3;
    var zip_code = locationDetail.zip_code,
      ld_city = locationDetail.city,
      state = locationDetail.state,
      country = locationDetail.country,
      instore_pickup = locationDetail.instore_pickup,
      local_delivery = locationDetail.local_delivery;
    var _locationDetail$insto = locationDetail.instore_pickup_data,
      is_miles = _locationDetail$insto.miles,
      postalCodes = _locationDetail$insto.postalCodes;
    var _locationDetail$local = locationDetail.local_delivery_data,
      ld_miles = _locationDetail$local.miles,
      local_delivery_fee = _locationDetail$local.local_delivery_fee,
      ld_pc = _locationDetail$local.postalCodes;
    if (!(zip_code !== null && zip_code !== void 0 && zip_code.length) || !(ld_city !== null && ld_city !== void 0 && ld_city.length) || !(state !== null && state !== void 0 && state.length) || !(country !== null && country !== void 0 && country.length)) {
      dispatchErrors(true, 'Zip, city, state and country are required fields.', 'error');
      return;
    }
    if (instore_pickup && !(is_miles !== null && is_miles !== void 0 && is_miles.length) && !(postalCodes !== null && postalCodes !== void 0 && postalCodes.length)) {
      dispatchErrors(true, 'In-store pick up is enabled. You must enter miles or postal codes.', 'error');
      return;
    }
    if (instore_pickup && (is_miles === null || is_miles === void 0 ? void 0 : is_miles.length) > 0 && is_miles <= 0) {
      dispatchErrors(true, 'In-store pick up miles value must be greater than 0.', 'error');
      return;
    }
    if (local_delivery) {
      if (!(ld_miles !== null && ld_miles !== void 0 && ld_miles.length) && !(ld_pc !== null && ld_pc !== void 0 && ld_pc.length)) {
        dispatchErrors(true, 'Local delivery is enabled. You must enter miles or postal codes.', 'error');
        return;
      }
      if ((ld_miles === null || ld_miles === void 0 ? void 0 : ld_miles.length) > 0 && ld_miles <= 0) {
        dispatchErrors(true, 'Local delivery miles value must be greater than 0.', 'error');
        return;
      }
      if (!(local_delivery_fee !== null && local_delivery_fee !== void 0 && local_delivery_fee.length)) {
        dispatchErrors(true, 'Local delivery is enabled. You must enter local delivery fee.', 'error');
        return;
      }
    }
    var is_codes = '',
      ld_codes = '';
    if (((_locationDetail$insto2 = locationDetail.instore_pickup_data.postalCodes) === null || _locationDetail$insto2 === void 0 ? void 0 : _locationDetail$insto2.length) === 1) {
      is_codes = locationDetail.instore_pickup_data.postalCodes[0];
    }
    if (((_locationDetail$insto3 = locationDetail.instore_pickup_data.postalCodes) === null || _locationDetail$insto3 === void 0 ? void 0 : _locationDetail$insto3.length) > 1) {
      is_codes = locationDetail.instore_pickup_data.postalCodes.join(',');
    }
    if (((_locationDetail$local2 = locationDetail.local_delivery_data.postalCodes) === null || _locationDetail$local2 === void 0 ? void 0 : _locationDetail$local2.length) === 1) {
      ld_codes = locationDetail.local_delivery_data.postalCodes[0];
    }
    if (((_locationDetail$local3 = locationDetail.local_delivery_data.postalCodes) === null || _locationDetail$local3 === void 0 ? void 0 : _locationDetail$local3.length) > 1) {
      ld_codes = locationDetail.local_delivery_data.postalCodes.join(',');
    }
    var updatedLocationDetails = _objectSpread(_objectSpread({}, locationDetail), {}, {
      instore_pickup_data: _objectSpread(_objectSpread({}, locationDetail.instore_pickup_data), {}, {
        postalCodes: is_codes
      }),
      local_delivery_data: _objectSpread(_objectSpread({}, locationDetail.local_delivery_data), {}, {
        postalCodes: ld_codes
      })
    });
    var data = city.length > 0 ? _objectSpread(_objectSpread({}, updatedLocationDetails), {}, {
      city: city
    }) : updatedLocationDetails;
    dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.saveLocation)(shopOrigin, data));
  }, [locationDetail, city, dispatch, shopOrigin, dispatchErrors]);
  return warehouses && dropships ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.Page, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_components_Table__WEBPACK_IMPORTED_MODULE_4__.DisplayLocations, {
      title: "Warehouse Locations",
      data: warehouses,
      setLocationType: setLocationDetail,
      editLocation: editLocation
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_components_Table__WEBPACK_IMPORTED_MODULE_4__.DisplayLocations, {
      title: "Drop ship Locations",
      data: dropships,
      setLocationType: setLocationDetail,
      editLocation: editLocation
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_components_LocationForm__WEBPACK_IMPORTED_MODULE_5__["default"], {
      locationDetail: locationDetail,
      setLocationDetail: setLocationDetail,
      city: city,
      setCity: setCity,
      getGoogleLocation: getGoogleLocation,
      handleChange: handleChange,
      handleSubmit: handleSubmit
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_components_LocationModals__WEBPACK_IMPORTED_MODULE_7__["default"], {})]
  }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_components_PageSkeleton__WEBPACK_IMPORTED_MODULE_2__["default"], {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Loading, {})
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Locations);

/***/ }),

/***/ "./resources/js/src/components/Table.js":
/*!**********************************************!*\
  !*** ./resources/js/src/components/Table.js ***!
  \**********************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "DisplayLocations": () => (/* binding */ DisplayLocations)
/* harmony export */ });
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Page/Page.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Card/Card.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/ResourceList/ResourceList.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Stack/Stack.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Heading/Heading.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/EmptyState/EmptyState.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _Constants_states__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../Constants/states */ "./resources/js/src/Constants/states.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }







function DisplayLocations(_ref) {
  var title = _ref.title,
    data = _ref.data,
    setLocationType = _ref.setLocationType,
    editLocation = _ref.editLocation;
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_0__.useDispatch)();
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_0__.useSelector)(function (state) {
      return state.app;
    }),
    shopOrigin = _useSelector.shopOrigin,
    alertMessageType = _useSelector.alertMessageType,
    modal = _useSelector.modal,
    locationId = _useSelector.locationId;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Page, {
    title: title,
    subtitle: title === 'Warehouse Locations' ? "Identify the stocking locations that inventory the items you sell that aren\u2019t\n\t\t\t\t\tshipped from a specific drop ship location. If a shopping cart contains items\n\t\t\t\t\tthat are warehoused and there is more than one warehouse defined, the warehouse\n\t\t\t\t\tclosest to the ship-to address is used as the ship-from address." : "Locations that inventory specific items that are drop shipped to the destination. Use the product's settings page to identify it as a drop shipped item and its associated drop ship location. Orders that include drop shipped items will display a single figure for the shipping rate estimate that is equal to the sum of the cheapest option of each shipment required to fulfill the order.",
    primaryAction: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.Button, {
      primary: true,
      onClick: function onClick() {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_1__.toggleModalDisplay)(true, 'LOCATION_MODAL'));
        setLocationType(_objectSpread(_objectSpread({}, _Constants_states__WEBPACK_IMPORTED_MODULE_2__["default"].locations), {}, {
          location_type: title === 'Warehouse Locations' ? 1 : 2
        }));
      },
      children: "Add"
    }),
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Card, {
      children: (data === null || data === void 0 ? void 0 : data.length) > 0 ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.ResourceList, {
        resourceName: {
          singular: 'location',
          plural: 'locations'
        },
        items: data && data.map(function (item) {
          var _item$uuid;
          return {
            nickname: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
              children: item.nickname
            }),
            id: (_item$uuid = item.uuid) !== null && _item$uuid !== void 0 ? _item$uuid : item.location_id,
            type: item.type,
            address: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("span", {
              children: [item.address ? item.address + ',' : null, " ", item.city, ' ', item.state, " ", item.zip_code, ", ", item.country]
            }),
            carrier_image: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("img", {
              style: {
                width: '30px'
              },
              alt: item.nickname,
              src: "images/location.png"
            })
          };
        }),
        renderItem: function renderItem(item) {
          var carrier_image = item.carrier_image,
            nickname = item.nickname,
            address = item.address,
            id = item.id;
          return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.ResourceList.Item, {
            media: carrier_image,
            id: id,
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Stack, {
              alignment: "center",
              children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Stack.Item, {
                fill: true,
                children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Heading, {
                  children: nickname
                }), address]
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Stack.Item, {
                children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.Button, {
                  plain: true,
                  size: "slim",
                  onClick: function onClick() {
                    editLocation(id);
                    dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_1__.toggleModalDisplay)(true, 'LOCATION_MODAL'));
                  },
                  children: "Edit"
                }, id)
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Stack.Item, {
                children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.Button, {
                  plain: true,
                  id: id,
                  size: "slim",
                  destructive: true,
                  onClick: function onClick() {
                    dispatch({
                      type: 'SET_LOCATION_ID',
                      payload: id
                    });
                    dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_1__.confirmDropshipDelete)(id, shopOrigin));
                  },
                  loading: alertMessageType === 'loading' && locationId === id && !modal.open,
                  children: "Delete"
                }, id)
              })]
            })
          }, id);
        }
      }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.EmptyState, {
        heading: title === 'Warehouse Locations' ? 'No warehouse locations to show' : 'No drop ship locations to show',
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("p", {
          children: title === 'Warehouse Locations' ? 'Add warehouse locations to the list.' : 'Add drop ship locations to the list.'
        })
      })
    })
  });
}

/***/ }),

/***/ "./node_modules/@shopify/polaris-icons/dist/icons/EnableSelectionMinor.svg.mjs":
/*!*************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris-icons/dist/icons/EnableSelectionMinor.svg.mjs ***!
  \*************************************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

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