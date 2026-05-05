import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import CollapsibleSection from './CollapsibleSection.vue'

describe('CollapsibleSection', () => {
  it('renders slot content when defaultOpen is true', () => {
    const wrapper = mount(CollapsibleSection, {
      props: { title: 'My Section', defaultOpen: true },
      slots: { default: '<p data-testid="slot-content">Hello</p>' },
    })
    const content = wrapper.find('[data-testid="slot-content"]')
    expect(content.exists()).toBe(true)
    // v-show=true means no display:none
    expect((content.element as HTMLElement).style.display).not.toBe('none')
  })

  it('renders slot content in DOM but hidden when defaultOpen is false', () => {
    const wrapper = mount(CollapsibleSection, {
      props: { title: 'My Section', defaultOpen: false },
      slots: { default: '<p data-testid="slot-content">Hello</p>' },
    })
    const content = wrapper.find('[data-testid="slot-content"]')
    expect(content.exists()).toBe(true)
    // v-show=false applies display:none to the wrapper div
    const contentWrapper = wrapper.find('.collapsible-content')
    expect((contentWrapper.element as HTMLElement).style.display).toBe('none')
  })

  it('clicking header when open collapses content and sets aria-expanded to false', async () => {
    const wrapper = mount(CollapsibleSection, {
      props: { title: 'My Section', defaultOpen: true },
      slots: { default: '<p>Content</p>' },
    })
    const button = wrapper.find('.collapsible-header')
    await button.trigger('click')
    expect(button.attributes('aria-expanded')).toBe('false')
    const contentWrapper = wrapper.find('.collapsible-content')
    expect((contentWrapper.element as HTMLElement).style.display).toBe('none')
  })

  it('clicking header when closed expands content and sets aria-expanded to true', async () => {
    const wrapper = mount(CollapsibleSection, {
      props: { title: 'My Section', defaultOpen: false },
      slots: { default: '<p>Content</p>' },
    })
    const button = wrapper.find('.collapsible-header')
    await button.trigger('click')
    expect(button.attributes('aria-expanded')).toBe('true')
    const contentWrapper = wrapper.find('.collapsible-content')
    expect((contentWrapper.element as HTMLElement).style.display).not.toBe('none')
  })

  it('renders title prop text in the header button', () => {
    const wrapper = mount(CollapsibleSection, {
      props: { title: 'Funnel History' },
    })
    const button = wrapper.find('.collapsible-header')
    expect(button.text()).toContain('Funnel History')
  })

  it('aria-expanded starts true when defaultOpen is true', () => {
    const wrapper = mount(CollapsibleSection, {
      props: { title: 'Section', defaultOpen: true },
    })
    expect(wrapper.find('.collapsible-header').attributes('aria-expanded')).toBe('true')
  })

  it('aria-expanded starts false when defaultOpen is false', () => {
    const wrapper = mount(CollapsibleSection, {
      props: { title: 'Section', defaultOpen: false },
    })
    expect(wrapper.find('.collapsible-header').attributes('aria-expanded')).toBe('false')
  })

  it('aria-expanded defaults to true when defaultOpen is omitted', () => {
    const wrapper = mount(CollapsibleSection, {
      props: { title: 'Section' },
    })
    expect(wrapper.find('.collapsible-header').attributes('aria-expanded')).toBe('true')
  })

  it('aria-controls on button matches id of content div', () => {
    const wrapper = mount(CollapsibleSection, {
      props: { title: 'Section' },
    })
    const controlsId = wrapper.find('.collapsible-header').attributes('aria-controls')
    const contentId = wrapper.find('.collapsible-content').attributes('id')
    expect(controlsId).toBeTruthy()
    expect(controlsId).toBe(contentId)
  })

  it('chevron span has aria-hidden="true"', () => {
    const wrapper = mount(CollapsibleSection, {
      props: { title: 'Section' },
    })
    const chevron = wrapper.find('.chevron')
    expect(chevron.attributes('aria-hidden')).toBe('true')
  })

  it('Space key expands a collapsed section', async () => {
    const wrapper = mount(CollapsibleSection, {
      props: { title: 'Section', defaultOpen: false },
      slots: { default: '<p>Content</p>' },
    })
    const button = wrapper.find('.collapsible-header')
    await button.trigger('keydown', { key: ' ', code: 'Space' })
    expect(button.attributes('aria-expanded')).toBe('true')
    const contentWrapper = wrapper.find('.collapsible-content')
    expect((contentWrapper.element as HTMLElement).style.display).not.toBe('none')
  })

  it('derives data-testid from title', () => {
    const wrapper = mount(CollapsibleSection, {
      props: { title: 'Starting Word' },
    })
    const button = wrapper.find('.collapsible-header')
    expect(button.attributes('data-testid')).toBe('collapsible-header-starting-word')
  })
})
