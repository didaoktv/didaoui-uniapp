<template>
	<view class="dd-avatar-group">
		<view
		    class="dd-avatar-group__item"
		    v-for="(item, index) in showUrl"
		    :key="index"
		    :style="{
				marginLeft: index === 0 ? 0 : addUnit(-size * gap)
			}"
		>
			<dd-avatar
			    :size="size"
			    :shape="shape"
			    :mode="mode"
			    :src="testObject(item) ? keyName && item[keyName] || item.url : item"
			></dd-avatar>
			<view
			    class="dd-avatar-group__item__show-more"
			    v-if="showMore && index === showUrl.length - 1 && (urls.length > maxCount || extraValue > 0)"
				@tap="clickHandler"
			>
				<dd-text
				    color="#ffffff"
				    :size="size * 0.4"
				    :text="`+${extraValue || urls.length - showUrl.length}`"
					align="center"
					customStyle="justify-content: center"
				></dd-text>
			</view>
		</view>
	</view>
</template>

<script setup lang="ts">
	import { computed } from 'vue'
	import DdAvatar from '../dd-avatar/dd-avatar.vue'
	import DdText from '../dd-text/dd-text.vue'
	import { addUnit } from '../../libs/function/index.js';
	import test from '../../libs/function/test';
	/**
	 * AvatarGroup  头像组
	 * @description 本组件一般用于展示头像的地方，如个人中心，或者评论列表页的用户头像展示等场所。
	 *
	 * @property {Array}           urls     头像图片组 （默认 [] ）
	 * @property {String | Number} maxCount 最多展示的头像数量 （ 默认 5 ）
	 * @property {String}          shape    头像形状（ 'circle' (默认) | 'square' ）
	 * @property {String}          mode     图片裁剪模式（默认 'scaleToFill' ）
	 * @property {Boolean}         showMore 超出maxCount时是否显示查看更多的提示 （默认 true ）
	 * @property {String | Number} size      头像大小 （默认 40 ）
	 * @property {String}          keyName  指定从数组的对象元素中读取哪个属性作为图片地址 
	 * @property {String | Number} gap      头像之间的遮挡比例（0.4代表遮挡40%）  （默认 0.5 ）
	 * @property {String | Number} extraValue  需额外显示的值
	 * @event    {Function}        showMore 头像组更多点击
	 * @example  <dd-avatar-group:urls="urls" size="35" gap="0.4" ></dd-avatar-group:urls=>
	 */
	interface Props {
		// 头像图片组
		urls?: any[]
		// 最多展示的头像数量
		maxCount?: any
		// 头像形状
		shape?: string
		// 图片裁剪模式
		mode?: string
		// 超出maxCount时是否显示查看更多的提示
		showMore?: boolean
		// 头像大小
		size?: any
		// 指定从数组的对象元素中读取哪个属性作为图片地址
		keyName?: string
		// 头像之间的遮挡比例
		gap?: any
		// 需额外显示的值
		extraValue?: any
	}

	const props = withDefaults(defineProps<Props>(), {
		urls: () => [],
		maxCount: 5,
		shape: 'circle',
		mode: 'scaleToFill',
		showMore: true,
		size: 40,
		keyName: '',
		gap: 0.5,
		extraValue: 0,
	})

	const emit = defineEmits<{ (e: 'showMore'): void }>()

	const testObject = test.object

	const showUrl = computed(() => props.urls.slice(0, props.maxCount))

	function clickHandler() {
		emit('showMore')
	}

	defineExpose({ showUrl, clickHandler })
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

	.dd-avatar-group {
		@include dd-flex;

		&__item {
			margin-left: -20rpx;
			position: relative;

			&--no-indent {
				// 如果你想质疑作者不会使用:first-child，说明你太年轻，因为nvue不支持
				margin-left: 0;
			}

			&__show-more {
				position: absolute;
				top: 0;
				bottom: 0;
				left: 0;
				right: 0;
				background-color: rgba($dd-color-black, 0.3);
				@include dd-flex;
				align-items: center;
				justify-content: center;
				border-radius: $dd-radius-full;
			}
		}
	}
</style>
