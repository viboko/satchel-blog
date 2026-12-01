# frozen_string_literal: true

module Satchel
  # Lays a run of posts out in rows for the blog's grid of cards, which is
  # three narrow cards wide on a wide screen. Each row is one of three
  # shapes: a wide card then a narrow one, a narrow card then a wide one, or
  # three narrow cards. A wide card shows the post's picture, so a post with
  # its own picture, an `image` or a `logo`, is given the wide place when it
  # can be, and a row of three is used when neither of the next two posts
  # has one. Rows of the
  # same shape aren't put one after another where there's a choice.
  #
  #   {% assign cards = posts | post_rows %}
  #   {% for card in cards %} ... card.post, card.wide ... {% endfor %}
  #
  # `rows` limits how many rows are laid out, as on the home page, which has
  # one. Without it, every post is placed, and the rows are arranged so that
  # the last one isn't a single card on its own, unless there's only one
  # post.
  #
  # The layout is decided when the site is built. On a narrower screen, the
  # grid is two cards wide and a wide card takes a whole row; see
  # .post-cards in _sass/custom.scss.
  module PostRows
    WIDE_NARROW = [true, false].freeze
    NARROW_WIDE = [false, true].freeze
    THREE = [false, false, false].freeze

    def post_rows(posts, rows = nil)
      posts = Array(posts)
      cards = []
      last = nil
      i = 0
      while i < posts.size && (rows.nil? || rows.positive?)
        shape = choose(posts[i], posts[i + 1], posts.size - i, last, rows.nil?)
        shape.each_with_index do |wide, j|
          post = posts[i + j]
          cards << { "post" => post, "wide" => wide } if post
        end
        i += shape.size
        last = shape
        rows -= 1 if rows
      end
      cards
    end

    private

    def choose(first, second, left, last, all)
      return [true] if left == 1
      return pair(first, second, last) if left == 2

      if all
        # Keeps a single card from being left over for the last row.
        return THREE if left == 3
        return pair(first, second, last) if left == 4
      end

      if picture?(first) || picture?(second) || last == THREE
        pair(first, second, last)
      else
        THREE
      end
    end

    # A wide card and a narrow one, with the wide place going to whichever
    # of the two has its own picture, or else on the other side from the
    # last row's.
    def pair(first, second, last)
      return WIDE_NARROW if picture?(first) && !picture?(second)
      return NARROW_WIDE if picture?(second) && !picture?(first)

      last == WIDE_NARROW ? NARROW_WIDE : WIDE_NARROW
    end

    def picture?(post)
      return false unless post

      data = post.respond_to?(:to_liquid) ? post.to_liquid : post
      %w[image logo].any? { |key| !data[key].to_s.strip.empty? }
    end
  end
end

Liquid::Template.register_filter(Satchel::PostRows)
