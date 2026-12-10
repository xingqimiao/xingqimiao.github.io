import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import JoinClient from './JoinClient'
import JoinUsPage from '@/app/(zh)/join/page'

const content = {
  description_html: '<p>中文加入正文</p><p>中文加入补充</p>',
  description_html_en: '<p>English join body</p>',
  donation_link: 'https://www.buymeacoffee.com/kiramyao',
  twitter_intro: '/pic/join/x.png',
  twitter_url: 'https://x.com/kiraequal',
}

const links = [
  {
    id: 'volunteer-recruitment',
    enabled: true,
    label: '加入 KiraMyao Equal｜志愿者招募表',
    url: 'https://forms.example/volunteer',
    source: 'Google Forms',
    logo: '/pic/join/forms.svg',
    order: 1,
  },
]

describe('join page localized rendering', () => {
  it('renders Chinese content with only the three requested English button labels', () => {
    const html = renderToStaticMarkup(
      <JoinClient locale="zh" content={content} links={links} />,
    )

    expect(html).toContain('>加入我们，让改变发生</h1>')
    expect(html).toContain('lang="zh-CN"')
    expect(html).toContain('中文加入正文')
    expect(html).toContain('中文加入补充')
    expect(html).toContain('加入 KiraMyao Equal｜志愿者招募表')
    expect(html).toContain('>Open</span>')
    expect(html).not.toContain('微信赞助')
    expect(html).toContain('赞助支持')
    expect(html).toContain('关注 Twitter (X)')
    expect(html).toContain('>Open profile</a>')
    expect(html).toContain('href="https://forms.example/volunteer"')
    expect(html).toContain('src="/pic/join/forms.svg"')
    expect(html).toContain('href="https://www.buymeacoffee.com/kiramyao"')
    expect(html).toContain('https://img.buymeacoffee.com/button-api/?text=Buy me a rainbow&amp;emoji=🌈&amp;slug=kiramyao&amp;button_colour=FFDD00&amp;font_colour=000000&amp;font_family=Poppins&amp;outline_colour=000000&amp;coffee_colour=ffffff')
    expect(html).toContain('src="/pic/join/x.png"')
    expect(html).toContain('href="https://x.com/kiraequal"')
    expect(html).toContain('href="/"')
    expect(html).toContain('>Back to home</a>')
    expect(html).not.toContain('role="note"')
    expect(html).not.toContain('English content is unavailable')
  })

  it('renders the submission and feedback email cards', () => {
    const html = renderToStaticMarkup(
      <JoinClient locale="zh" content={content} links={links} />,
    )

    expect(html).toContain('>投稿邮箱</span>')
    expect(html).toContain('>反馈邮箱</span>')
    expect(html).toContain('mailto:stories@kiramyao.com')
    expect(html).toContain('mailto:report@kiramyao.com')
    expect(html).toContain('stories@kiramyao.com')
    expect(html).toContain('report@kiramyao.com')
  })

  it('renders the default route with the Chinese shell', () => {
    const html = renderToStaticMarkup(<JoinUsPage />)

    expect(html).toContain('>加入我们，让改变发生</h1>')
    expect(html).toContain('lang="zh-CN"')
    expect(html).toContain('>Open</span>')
    expect(html).toContain('>Back to home</a>')
    expect(html).not.toContain('role="note"')
  })
})
