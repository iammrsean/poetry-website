import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import PoemView from '../../src/views/PoemView.vue'

vi.mock('../../src/components/SceneCanvas.vue', () => ({
  default: { template: '<canvas />', props: ['scene'] },
}))

const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: '/', component: { template: '<div/>' } },
    { path: '/poem/:id', component: PoemView },
    { path: '/poet/:id', component: { template: '<div/>' } },
  ],
})

describe('PoemView', () => {
  let wrapper
  let play
  let pause

  beforeEach(() => {
    play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
    pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  })

  afterEach(() => {
    wrapper?.unmount()
    wrapper = undefined
    vi.restoreAllMocks()
  })

  it('autoplays each poem and pauses the previous audio when switching poems', async () => {
    await router.push('/poem/jingye-si')
    wrapper = mount(PoemView, { global: { plugins: [router] } })
    expect(wrapper.get('audio').attributes('src')).toMatch(/jingye-si\.m4a$/)
    expect(play).toHaveBeenCalledTimes(1)

    await router.push('/poem/qing-ming')
    await flushPromises()
    expect(wrapper.get('audio').attributes('src')).toMatch(/qing-ming\.m4a$/)
    expect(play).toHaveBeenCalledTimes(2)
    expect(pause).toHaveBeenCalledTimes(1)
  })

  it('allows manual playback after autoplay is blocked, then pause and replay', async () => {
    play.mockRejectedValueOnce(new DOMException('Playback blocked', 'NotAllowedError'))
    await router.push('/poem/jingye-si')
    wrapper = mount(PoemView, { global: { plugins: [router] } })
    await flushPromises()

    const audio = wrapper.get('audio')
    const button = wrapper.get('.recitation-button')
    expect(button.text()).toBe('听诗')
    await button.trigger('click')
    expect(play).toHaveBeenCalledTimes(2)

    await audio.trigger('play')
    expect(button.text()).toBe('暂停朗读')
    await button.trigger('click')
    expect(pause).toHaveBeenCalledTimes(1)
    await audio.trigger('pause')
    expect(button.text()).toBe('继续朗读')
    await audio.trigger('ended')
    expect(button.text()).toBe('重听')
  })

  it('keeps the retry action when a failed audio load also emits pause', async () => {
    await router.push('/poem/jingye-si')
    wrapper = mount(PoemView, { global: { plugins: [router] } })

    const audio = wrapper.get('audio')
    await audio.trigger('play')
    await audio.trigger('error')
    await audio.trigger('pause')

    expect(wrapper.get('[role="status"]').text()).toBe('音频暂时无法播放')
    expect(wrapper.get('.recitation-button').text()).toBe('重试朗读')
  })

  it('displays poem title', async () => {
    await router.push('/poem/jingye-si')
    wrapper = mount(PoemView, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.text()).toContain('静夜思')
  })

  it('shows 404 message for unknown poem', async () => {
    await router.push('/poem/nonexistent-poem')
    wrapper = mount(PoemView, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.text()).toContain('未找到')
  })

  it('displays poem lines', async () => {
    await router.push('/poem/jingye-si')
    wrapper = mount(PoemView, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.text()).toContain('床前明月光')
  })

  it('displays translation section', async () => {
    await router.push('/poem/jingye-si')
    wrapper = mount(PoemView, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.text()).toContain('白话')
  })
})
