import type { App } from 'vue'

// === Input (27) ===
import DdButton from './components/dd-button/dd-button.vue'
import DdCodeButton from './components/dd-code-button/dd-code-button.vue'
import DdInput from './components/dd-input/dd-input.vue'
import DdSwitch from './components/dd-switch/dd-switch.vue'
import DdCheckbox from './components/dd-checkbox/dd-checkbox.vue'
import DdCheckboxGroup from './components/dd-checkbox-group/dd-checkbox-group.vue'
import DdRadio from './components/dd-radio/dd-radio.vue'
import DdRadioGroup from './components/dd-radio-group/dd-radio-group.vue'
import DdForm from './components/dd-form/dd-form.vue'
import DdSearchBar from './components/dd-search-bar/dd-search-bar.vue'
import DdSlider from './components/dd-slider/dd-slider.vue'
import DdStepper from './components/dd-stepper/dd-stepper.vue'
import DdDatePicker from './components/dd-date-picker/dd-date-picker.vue'
import DdField from './components/dd-field/dd-field.vue'
import DdPicker from './components/dd-picker/dd-picker.vue'
import DdRate from './components/dd-rate/dd-rate.vue'
import DdUpload from './components/dd-upload/dd-upload.vue'
import DdIcon from './components/dd-icon/dd-icon.vue'
import DdKeyboard from './components/dd-keyboard/dd-keyboard.vue'
import DdNumberKeyboard from './components/dd-number-keyboard/dd-number-keyboard.vue'
import DdCarKeyboard from './components/dd-car-keyboard/dd-car-keyboard.vue'
import DdCascader from './components/dd-cascader/dd-cascader.vue'
import DdGoodsSku from './components/dd-goods-sku/dd-goods-sku.vue'
import DdPackageSku from './components/dd-package-sku/dd-package-sku.vue'
import DdTreeSelect from './components/dd-tree-select/dd-tree-select.vue'
import DdArea from './components/dd-area/dd-area.vue'
import DdCodeInput from './components/dd-code-input/dd-code-input.vue'

export type { AreaNode } from './components/dd-area/area'
export type { SwipeableTabOption } from './components/dd-swipeable-tab/swipeable-tab'

// === Navigation (14) ===
import DdNavigation from './components/dd-navigation/dd-navigation.vue'
import DdSegmentedTab from './components/dd-segmented-tab/dd-segmented-tab.vue'
import DdSwipeableTab from './components/dd-swipeable-tab/dd-swipeable-tab.vue'
import DdTabPane from './components/dd-tab-pane/dd-tab-pane.vue'
import DdDrawer from './components/dd-drawer/dd-drawer.vue'
import DdTabbar from './components/dd-tabbar/dd-tabbar.vue'
import DdTabbarItem from './components/dd-tabbar-item/dd-tabbar-item.vue'
import DdBacktop from './components/dd-backtop/dd-backtop.vue'
import DdCollapse from './components/dd-collapse/dd-collapse.vue'
import DdCollapseItem from './components/dd-collapse-item/dd-collapse-item.vue'
import DdDropdownMenu from './components/dd-dropdown-menu/dd-dropdown-menu.vue'
import DdDropdownItem from './components/dd-dropdown-item/dd-dropdown-item.vue'
import DdSidebar from './components/dd-sidebar/dd-sidebar.vue'
import DdSidebarItem from './components/dd-sidebar-item/dd-sidebar-item.vue'

// === Layout (15) ===
import DdCard from './components/dd-card/dd-card.vue'
import DdRoomCard from './components/dd-room-card/dd-room-card.vue'
import DdGoodsCard from './components/dd-goods-card/dd-goods-card.vue'
import DdFeatureGrid from './components/dd-feature-grid/dd-feature-grid.vue'
import DdWaterfall from './components/dd-waterfall/dd-waterfall.vue'
import DdSticky from './components/dd-sticky/dd-sticky.vue'
import DdBillDetail from './components/dd-bill-detail/dd-bill-detail.vue'
import DdWorkorderCard from './components/dd-workorder-card/dd-workorder-card.vue'
import DdOrderList from './components/dd-order-list/dd-order-list.vue'
import DdCalendar from './components/dd-calendar/dd-calendar.vue'
import DdWeekGrid from './components/dd-week-grid/dd-week-grid.vue'
import DdQrcode from './components/dd-qrcode/dd-qrcode.vue'
import DdSubmitBar from './components/dd-submit-bar/dd-submit-bar.vue'
import DdCartBar from './components/dd-cart-bar/dd-cart-bar.vue'
import DdPaySheet from './components/dd-pay-sheet/dd-pay-sheet.vue'

// === Display (30) ===
import DdTag from './components/dd-tag/dd-tag.vue'
import DdStatCard from './components/dd-stat-card/dd-stat-card.vue'
import DdChampionCard from './components/dd-champion-card/dd-champion-card.vue'
import DdAvatar from './components/dd-avatar/dd-avatar.vue'
import DdAvatarGroup from './components/dd-avatar-group/dd-avatar-group.vue'
import DdBadge from './components/dd-badge/dd-badge.vue'
import DdListCell from './components/dd-list-cell/dd-list-cell.vue'
import DdCell from './components/dd-cell/dd-cell.vue'
import DdCellGroup from './components/dd-cell-group/dd-cell-group.vue'
import DdFold from './components/dd-fold/dd-fold.vue'
import DdCountDown from './components/dd-count-down/dd-count-down.vue'
import DdDivider from './components/dd-divider/dd-divider.vue'
import DdImage from './components/dd-image/dd-image.vue'
import DdProgress from './components/dd-progress/dd-progress.vue'
import DdSkeleton from './components/dd-skeleton/dd-skeleton.vue'
import DdEmptyState from './components/dd-empty-state/dd-empty-state.vue'
import DdStep from './components/dd-step/dd-step.vue'
import DdSteps from './components/dd-steps/dd-steps.vue'
import DdText from './components/dd-text/dd-text.vue'
import DdLink from './components/dd-link/dd-link.vue'
import DdCopy from './components/dd-copy/dd-copy.vue'
import DdAlbum from './components/dd-album/dd-album.vue'
import DdCoupon from './components/dd-coupon/dd-coupon.vue'
import DdParse from './components/dd-parse/dd-parse.vue'
import DdMarkdown from './components/dd-markdown/dd-markdown.vue'
import DdPrice from './components/dd-price/dd-price.vue'
import DdNoticeBar from './components/dd-notice-bar/dd-notice-bar.vue'
import DdResult from './components/dd-result/dd-result.vue'
import DdVideo from './components/dd-video/dd-video.vue'
import DdWatermark from './components/dd-watermark/dd-watermark.vue'

// === Overlay (11) ===
import DdPortal from './components/dd-portal/dd-portal.vue'
import DdModal from './components/dd-modal/dd-modal.vue'
import DdActionSheet from './components/dd-action-sheet/dd-action-sheet.vue'
import DdToast from './components/dd-toast/dd-toast.vue'
import DdAlert from './components/dd-alert/dd-alert.vue'
import DdLoading from './components/dd-loading/dd-loading.vue'
import DdDialog from './components/dd-dialog/dd-dialog.vue'
import DdOverlay from './components/dd-overlay/dd-overlay.vue'
import DdPopup from './components/dd-popup/dd-popup.vue'
import DdPopover from './components/dd-popover/dd-popover.vue'
import DdPopoverItem from './components/dd-popover-item/dd-popover-item.vue'

// === Interaction (6) ===
import DdSwipeAction from './components/dd-swipe-action/dd-swipe-action.vue'
import DdSwipe from './components/dd-swipe/dd-swipe.vue'
import DdSwipeItem from './components/dd-swipe-item/dd-swipe-item.vue'
import DdPullRefresh from './components/dd-pull-refresh/dd-pull-refresh.vue'
import DdLoadmore from './components/dd-loadmore/dd-loadmore.vue'
import DdVirtualList from './components/dd-virtual-list/dd-virtual-list.vue'

// === Host Adapt (8) ===
import DdNavbar from './components/dd-navbar/dd-navbar.vue'
import DdStatusBar from './components/dd-status-bar/dd-status-bar.vue'
import DdNavbarCapsule from './components/dd-navbar-capsule/dd-navbar-capsule.vue'
import DdPlaceholder from './components/dd-placeholder/dd-placeholder.vue'
import DdSafeArea from './components/dd-safe-area/dd-safe-area.vue'
import DdPage from './components/dd-page/dd-page.vue'
import DdScrollView from './components/dd-scroll-view/dd-scroll-view.vue'
import DdKeyboardAvoid from './components/dd-keyboard-avoid/dd-keyboard-avoid.vue'

// === Canvas (5) ===
import DdCanvas from './components/dd-canvas/dd-canvas.vue'
import DdBarcode from './components/dd-barcode/dd-barcode.vue'
import DdCropper from './components/dd-cropper/dd-cropper.vue'
import DdSignature from './components/dd-signature/dd-signature.vue'
import DdPoster from './components/dd-poster/dd-poster.vue'

const components = {
  DdButton, DdCodeButton, DdInput, DdSwitch, DdCheckbox, DdCheckboxGroup, DdRadio, DdRadioGroup, DdForm,
  DdSearchBar, DdSlider, DdStepper, DdDatePicker, DdField,
  DdPicker, DdRate, DdUpload, DdIcon,
  DdKeyboard, DdNumberKeyboard, DdCarKeyboard, DdCascader, DdGoodsSku, DdPackageSku, DdTreeSelect, DdArea, DdCodeInput,
  DdNavigation, DdSegmentedTab, DdSwipeableTab,
  DdTabPane,
  DdDrawer, DdTabbar, DdTabbarItem, DdBacktop,
  DdCollapse, DdCollapseItem, DdDropdownMenu, DdDropdownItem,
  DdSidebar, DdSidebarItem,
  DdCard, DdRoomCard, DdGoodsCard, DdFeatureGrid, DdWaterfall, DdSticky, DdBillDetail, DdWorkorderCard, DdOrderList, DdCalendar, DdWeekGrid, DdQrcode,
  DdSubmitBar,
  DdCartBar,
  DdPaySheet,
  DdTag, DdStatCard, DdChampionCard, DdAvatar, DdAvatarGroup, DdBadge,
  DdListCell, DdCell, DdCellGroup, DdFold, DdCountDown, DdDivider,
  DdImage, DdProgress, DdSkeleton, DdEmptyState, DdStep, DdSteps,
  DdText, DdLink, DdCopy, DdAlbum, DdCoupon, DdParse, DdMarkdown, DdPrice,
  DdNoticeBar, DdResult, DdVideo, DdWatermark,
  DdModal, DdActionSheet, DdToast, DdAlert, DdLoading,
  DdPortal, DdDialog, DdOverlay, DdPopup, DdPopover, DdPopoverItem,
  DdSwipeAction, DdSwipe, DdSwipeItem, DdPullRefresh, DdLoadmore,
  DdVirtualList,
  DdNavbar, DdStatusBar, DdNavbarCapsule, DdPlaceholder, DdSafeArea, DdPage, DdScrollView, DdKeyboardAvoid,
  DdCanvas, DdBarcode, DdCropper, DdSignature, DdPoster,
}

export function install(app: App, ...options: any[]) {
  Object.entries(components).forEach(([name, comp]) => {
    app.component(name, comp)
  })
}

export default { install }

// 全量具名导出
export {
  components,
  DdButton, DdCodeButton, DdInput, DdSwitch, DdCheckbox, DdCheckboxGroup, DdRadio, DdRadioGroup, DdForm,
  DdSearchBar, DdSlider, DdStepper, DdDatePicker, DdField,
  DdPicker, DdRate, DdUpload, DdIcon,
  DdKeyboard, DdNumberKeyboard, DdCarKeyboard, DdCascader, DdGoodsSku, DdPackageSku, DdTreeSelect, DdArea, DdCodeInput,
  DdNavigation, DdSegmentedTab, DdSwipeableTab,
  DdTabPane,
  DdDrawer, DdTabbar, DdTabbarItem, DdBacktop,
  DdCollapse, DdCollapseItem, DdDropdownMenu, DdDropdownItem,
  DdSidebar, DdSidebarItem,
  DdCard, DdRoomCard, DdGoodsCard, DdFeatureGrid, DdWaterfall, DdSticky, DdBillDetail, DdWorkorderCard, DdOrderList, DdCalendar, DdWeekGrid, DdQrcode,
  DdSubmitBar,
  DdCartBar,
  DdPaySheet,
  DdTag, DdStatCard, DdChampionCard, DdAvatar, DdAvatarGroup, DdBadge,
  DdListCell, DdCell, DdCellGroup, DdFold, DdCountDown, DdDivider,
  DdImage, DdProgress, DdSkeleton, DdEmptyState, DdStep, DdSteps,
  DdText, DdLink, DdCopy, DdAlbum, DdCoupon, DdParse, DdMarkdown, DdPrice,
  DdNoticeBar, DdResult, DdVideo, DdWatermark,
  DdModal, DdActionSheet, DdToast, DdAlert, DdLoading,
  DdPortal, DdDialog, DdOverlay, DdPopup, DdPopover, DdPopoverItem,
  DdSwipeAction, DdSwipe, DdSwipeItem, DdPullRefresh, DdLoadmore,
  DdVirtualList,
  DdNavbar, DdStatusBar, DdNavbarCapsule, DdPlaceholder, DdSafeArea, DdPage, DdScrollView, DdKeyboardAvoid,
  DdCanvas, DdBarcode, DdCropper, DdSignature, DdPoster,
}

export * from './libs/utils'
export * from './libs/host'

// 表单校验类型（dd-form/dd-field 配套）
export type {
  DdFieldRule,
  DdFieldValidateTrigger,
  DdFieldInstance,
  DdFormContext,
} from './components/dd-form/rules'

// 套餐可选组类型（dd-package-sku 配套）
export type {
  PackageSkuItem,
  PackageSkuGroup,
  PackageSkuOption,
} from './components/dd-package-sku/package-sku'

// 购物车条目类型（dd-cart-bar 配套）
export type { DdCartItem } from './components/dd-cart-bar/cart-bar'

// 支付渠道类型（dd-pay-sheet 配套）
export type { PayChannel } from './components/dd-pay-sheet/pay-sheet'

// 订单列表条目类型（dd-order-list 配套）
export type { DdOrderItem, DdOrderLine } from './components/dd-order-list/order-list'

// 图标元数据（供 demo/文档消费，与 dd-icon.vue 内 SCSS &-- 规则保持一致）
export { iconNames, iconGroups, iconLabels } from './components/dd-icon/dd-icon.vue'
