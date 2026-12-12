<template>
  <!-- 传了 openType 才渲染原生 <button>，解锁 getPhoneNumber/chooseAvatar/share/contact 等开放能力；
       未传时仍是 <view>，现有用法零改动。H5/App 的 <button> 无开放能力，自动降级为普通按钮。
       ponytail: 内层内容 button/view 各一份（模板无法跨元素复用片段），新增插槽请同步两处。 -->
  <button
    v-if="openType"
    class="dd-btn"
    :class="rootClass"
    :open-type="openType"
    :lang="lang"
    :session-from="sessionFrom"
    :show-message-card="showMessageCard"
    :send-message-title="sendMessageTitle"
    :send-message-path="sendMessagePath"
    :send-message-img="sendMessageImg"
    :hover-class="hoverClass"
    :hover-stay-time="120"
    @click="onClick"
    @getphonenumber="onGetPhoneNumber"
    @chooseavatar="onChooseAvatar"
    @getuserinfo="onGetUserInfo"
    @contact="onContact"
    @share="onShare"
    @opensetting="onOpenSetting"
    @agreeprivacyauthorization="onAgreePrivacy"
    @error="onOpenTypeError"
  >
    <view v-if="loading" class="dd-btn__loading"></view>
    <template v-else>
      <slot v-if="$slots.icon" name="icon"></slot>
      <dd-icon v-else-if="icon" :name="icon" class="dd-btn__icon" />
    </template>
    <text v-if="$slots.default" class="dd-btn__label"><slot></slot></text>
  </button>

  <view
    v-else
    class="dd-btn"
    :class="rootClass"
    :hover-class="hoverClass"
    :hover-stay-time="120"
    @click="onClick"
  >
    <view v-if="loading" class="dd-btn__loading"></view>
    <template v-else>
      <slot v-if="$slots.icon" name="icon"></slot>
      <dd-icon v-else-if="icon" :name="icon" class="dd-btn__icon" />
    </template>
    <text v-if="$slots.default" class="dd-btn__label"><slot></slot></text>
  </view>
</template>

<script setup lang="ts">
import { computed, useSlots } from "vue";
import DdIcon from "../dd-icon/dd-icon.vue";

interface Props {
  type?:
    | "default"
    | "primary"
    | "secondary"
    | "ghost"
    | "text"
    | "success"
    | "warning"
    | "danger";
  /** 尺寸：xxs 行内附属最小号（复制等）/ xs 最小号 / sm 小号 / md 常规 / lg 大号；默认 md */
  size?: "xxs" | "xs" | "sm" | "md" | "lg";
  block?: boolean;
  round?: boolean;
  plain?: boolean;
  iconPosition?: "left" | "right";
  icon?: string;
  loading?: boolean;
  disabled?: boolean;
  /** 小程序开放能力：getPhoneNumber / chooseAvatar / share / contact / feedback 等；设置后渲染原生 <button>，H5/App 降级为普通按钮 */
  openType?: string;
  /** 语言，openType 相关场景（如 getRealNameAuth）使用 */
  lang?: string;
  /** 客服会话来源，openType=contact 时生效 */
  sessionFrom?: string;
  /** 是否展示消息卡片，openType=contact/share 时生效 */
  showMessageCard?: boolean;
  sendMessageTitle?: string;
  sendMessagePath?: string;
  sendMessageImg?: string;
}

const props = withDefaults(defineProps<Props>(), {
  type: "primary",
  size: "md",
  block: false,
  round: false,
  plain: false,
  iconPosition: "left",
  icon: "",
  loading: false,
  disabled: false,
  openType: "",
  lang: "",
  sessionFrom: "",
  showMessageCard: false,
  sendMessageTitle: "",
  sendMessagePath: "",
  sendMessageImg: "",
});

const emit = defineEmits<{
  (e: "click", val: Event): void;
  (e: "getphonenumber", val: any): void;
  (e: "chooseavatar", val: any): void;
  (e: "getuserinfo", val: any): void;
  (e: "contact", val: any): void;
  (e: "share", val: any): void;
  (e: "opensetting", val: any): void;
  (e: "agreeprivacyauthorization", val: any): void;
  (e: "error", val: any): void;
}>();

const slots = useSlots();
const isIconOnly = computed(
  () => !slots.default && (!!props.icon || !!slots.icon),
);

const rootClass = computed(() => [
  `dd-btn--${props.type}`,
  `dd-btn--${props.size}`,
  {
    "dd-btn--block": props.block,
    "dd-btn--round": props.round,
    "dd-btn--plain": props.plain,
    "dd-btn--icon-right": props.iconPosition === "right",
    "dd-btn--icon-only": isIconOnly.value,
    "dd-btn--loading": props.loading,
    "dd-btn--disabled": props.disabled,
  },
]);

const hoverClass = computed(() =>
  !props.disabled && !props.loading ? "dd-btn--hover" : "",
);

function onClick(e: Event) {
  if (props.disabled || props.loading) return;
  emit("click", e);
}

// 原生 <button> 开放能力事件透传（手机号 / 头像 / 用户信息 / 客服 / 分享 / 授权 / 错误）
const onGetPhoneNumber = (e: any) => emit("getphonenumber", e);
const onChooseAvatar = (e: any) => emit("chooseavatar", e);
const onGetUserInfo = (e: any) => emit("getuserinfo", e);
const onContact = (e: any) => emit("contact", e);
const onShare = (e: any) => emit("share", e);
const onOpenSetting = (e: any) => emit("opensetting", e);
const onAgreePrivacy = (e: any) => emit("agreeprivacyauthorization", e);
const onOpenTypeError = (e: any) => emit("error", e);
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-btn {
  @include dd-flex-center;
  @include dd-transition(background 0.2s, box-shadow 0.2s, opacity 0.2s);
  gap: $dd-space-1;
  margin: 0; // 原生 <button> 默认 margin:auto，抹平与 <view> 布局差异
  box-sizing: border-box;
  border: 1px solid transparent;
  border-radius: $dd-radius-md;
  font-family: $dd-font-body;
  white-space: nowrap;
  user-select: none;
  height: $dd-size-control-md;
  padding: 0 $dd-space-4;
  font-size: $dd-font-size-body;
  font-weight: 600;
  line-height: 1;

  // 原生 <button> 兜底：抹掉小程序默认的 ::after 1px 边框，视觉全交给 dd-btn--* 类
  &::after {
    border: none;
  }

  &__icon {
    font-size: $dd-font-size-h4;
    line-height: 1;
  }

  &__label {
    @include dd-ellipsis(1);
  }

  &__loading {
    width: 28rpx;
    height: 28rpx; // size-exempt: loading 圈内部件，非控件高度
    border: 3rpx solid currentColor;
    border-top-color: transparent;
    border-radius: 50%;
    animation: dd-btn-spin 0.6s linear infinite;
  }

  .dd-btn--icon-only {
    padding: 0;
    width: $dd-size-control-md;
    gap: 0;
  }

  &--block {
    display: flex;
    width: 100%;
  }

  &--icon-right {
    flex-direction: row-reverse;
  }
}

@keyframes dd-btn-spin {
  to {
    transform: rotate(360deg);
  }
}

.dd-btn--xxs {
  height: $dd-size-control-xxs;
  padding: 0 $dd-space-1;
  font-size: $dd-font-size-overline;
  border-radius: $dd-radius-sm;
  &.dd-btn--icon-only {
    width: $dd-size-control-xxs;
  }
  .dd-btn__loading {
    width: 14rpx;
    height: 14rpx; // size-exempt: loading 圈内部件，非控件高度
    border-width: 2rpx;
  }
}

.dd-btn--xs {
  height: $dd-size-control-xs;
  padding: 0 $dd-space-2;
  font-size: $dd-font-size-caption;
  &.dd-btn--icon-only {
    width: $dd-size-control-xs;
  }
  .dd-btn__loading {
    width: 18rpx;
    height: 18rpx; // size-exempt: loading 圈内部件，非控件高度
    border-width: 2rpx;
  }
}

.dd-btn--sm {
  height: $dd-size-control-sm;
  padding: 0 $dd-space-3;
  font-size: $dd-font-size-caption;
  &.dd-btn--icon-only {
    width: $dd-size-control-sm;
  }
  .dd-btn__loading {
    width: 22rpx;
    height: 22rpx; // size-exempt: loading 圈内部件，非控件高度
  }
}

.dd-btn--lg {
  height: $dd-size-control-lg;
  padding: 0 $dd-space-5;
  font-size: $dd-font-size-h4;
  &.dd-btn--icon-only {
    width: $dd-size-control-lg;
  }
  .dd-btn__loading {
    width: 34rpx;
    height: 34rpx; // size-exempt: loading 圈内部件，非控件高度
  }
}

.dd-btn--default {
  background: var(--dd-surface-container, #{$dd-surface-container});
  color: var(--dd-text-primary, #{$dd-text-primary});
  border-color: var(--dd-border-default, #{$dd-border-default});
}
.dd-btn--primary {
  background: var(--dd-primary, #{$dd-primary});
  color: $dd-neutral-50;
}
.dd-btn--secondary {
  background: var(--dd-surface-container, #{$dd-surface-container});
  color: var(--dd-primary-400, #{$dd-primary-400});
  border-color: var(--dd-border-default, #{$dd-border-default});
}
.dd-btn--ghost {
  background: transparent;
  color: var(--dd-text-secondary, #{$dd-text-secondary});
}
.dd-btn--text {
  background: transparent;
  color: var(--dd-primary-400, #{$dd-primary-400});
  border-color: transparent;
  border-radius: 0;
  height: auto;
  min-height: $dd-space-5;
  padding: 0 $dd-space-2;
  font-size: $dd-font-size-caption;
  font-weight: 500;
  &.dd-btn--icon-only {
    width: auto;
    padding: 0;
  }
}
.dd-btn--success {
  background: var(--dd-success, #{$dd-success});
  color: var(--dd-success-contrast, #{$dd-success-contrast});
}
.dd-btn--warning {
  background: var(--dd-warning, #{$dd-warning});
  color: var(--dd-warning-contrast, #{$dd-warning-contrast});
}
.dd-btn--danger {
  background: var(--dd-error, #{$dd-error});
  color: var(--dd-error-contrast, #{$dd-error-contrast});
}

// plain：线框按钮，透明底 + 保留各 type 的主题色文字/描边
.dd-btn--plain {
  background: transparent;
  border-color: currentColor;
  &.dd-btn--primary {
    color: var(--dd-primary, #{$dd-primary});
  }
  &.dd-btn--secondary {
    color: var(--dd-primary-400, #{$dd-primary-400});
    border-color: var(--dd-primary-400, #{$dd-primary-400});
  }
  &.dd-btn--success {
    color: var(--dd-success, #{$dd-success});
  }
  &.dd-btn--warning {
    color: var(--dd-warning, #{$dd-warning});
  }
  &.dd-btn--danger {
    color: var(--dd-error, #{$dd-error});
  }
}

.dd-btn--round {
  border-radius: $dd-radius-full;
}
.dd-btn--text.dd-btn--round {
  border-radius: $dd-radius-full;
}

.dd-btn--hover {
  opacity: 0.85;
}
.dd-btn--secondary.dd-btn--hover,
.dd-btn--ghost.dd-btn--hover,
.dd-btn--default.dd-btn--hover {
  opacity: 0.7;
}

.dd-btn--disabled {
  opacity: 0.5;
  @include dd-no-touch;
}
.dd-btn--loading {
  @include dd-no-touch;
}
</style>
