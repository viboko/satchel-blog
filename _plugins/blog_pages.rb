# frozen_string_literal: true

module Satchel
  # Splits the blog into pages, newest posts first: the home page holds
  # `blog_first_page` posts (the newest shown as a wide card, then a grid of
  # the rest), and /blog/page2/, /blog/page3/ and so on hold `blog_per_page`
  # each. With the defaults, 10 and 9, every page's grid is three full rows
  # of three.
  #
  # jekyll-paginate can't do this, since it gives every page the same number
  # of posts.
  #
  # Each page gets `page.blog`: its `posts`, its `number`, the
  # `total_pages`, and the `previous_path` and `next_path` of the pages
  # either side, if there are any. The home page, index.md with the home
  # layout, is the template for all of them. /blog/ itself redirects to it.
  class BlogPages < Jekyll::Generator
    safe true
    priority :lowest

    def generate(site)
      template = site.pages.find { |page| page.url == "/" }
      return unless template

      first = site.config.fetch("blog_first_page", 10)
      per_page = site.config.fetch("blog_per_page", 9)
      posts = site.posts.docs.reverse
      chunks = [posts.first(first)] + posts.drop(first).each_slice(per_page).to_a
      total = chunks.size

      chunks.each.with_index(1) do |chunk, number|
        page = number == 1 ? template : copy(site, template, number)
        page.data["blog"] = {
          "posts" => chunk,
          "number" => number,
          "total_pages" => total,
          "previous_path" => (path(number - 1) if number > 1),
          "next_path" => (path(number + 1) if number < total),
        }
      end
    end

    private

    def path(number)
      number == 1 ? "/" : "/blog/page#{number}/"
    end

    def copy(site, template, number)
      page = Jekyll::Page.new(site, site.source, template.dir, template.name)
      page.data = template.data.dup
      page.data["permalink"] = path(number)
      page.data["title"] = "Blog, page #{number}"
      page.data.delete("redirect_from")
      site.pages << page
      page
    end
  end
end
