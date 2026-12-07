{% comment %}
  How to run a demo by hand, as Markdown. Takes `demo`, an entry in
  _data/demos.yml, whose `run` has what differs between apps, and `level`,
  its headings' level (3 if not given). The steps clone the repo at `tag`,
  or at the tag for the demo's version if not given.
{% endcomment %}
{%- assign demo = include.demo -%}
{%- assign version_tag = demo.version | prepend: 'v' -%}
{%- assign tag = include.tag | default: version_tag -%}
{%- assign level = include.level | default: 3 -%}
{%- assign hashes = '######' | slice: 0, level -%}

{{ hashes }} Set up, the first time {#{{ demo.id }}-set-up}

1. Install [mise](https://mise.jdx.dev/getting-started.html){:target="_blank" rel="noopener"}
   and activate it in your shell, as its guide says. It installs the right
   version of Node. You also need git, and
   [just](https://just.systems/man/en/packages.html){:target="_blank" rel="noopener"},
   which runs the project's commands. On a Mac with Homebrew:

   ```bash
   brew install mise just
   ```

2. Clone the repo:

   ```bash
   git clone --branch {{ tag }} https://github.com/viboko/{{ demo.app }}.git
   cd {{ demo.app }}
   ```

3. Install everything the app needs:

   ```bash
   just install
   ```

{{ hashes }} Run the demo {#{{ demo.id }}-run}

1. Start a Solid server, and leave it running:

   ```bash
   just css-up
   ```

2. In a second terminal, in the same directory, start the app:

   ```bash
   just dev
   ```

3. Open a private window in your browser, and use it for every step from here.
   Closing it at the end clears what the sites remember.
4. Go to
   [http://localhost:3000/.account/login/password/register/](http://localhost:3000/.account/login/password/register/),
   and register with any email address and password. They stay on your
   computer.
5. Choose **Create pod**, and name it `my-pod`. This is its WebID:

   ```text
   http://localhost:3000/my-pod/profile/card#me
   ```

6. Go to [{{ demo.run.url }}]({{ demo.run.url }}). {{ demo.run.make }}
7. Open the panel from the right-hand half of the Save button, choose
   **Connect my Pod**, enter the WebID, and choose **Next**. Log in if you're
   asked to, then choose **Authorize**. Your work is saved to the Pod.
8. Go to the
   [Solid file manager](https://filemanager.solid-experiments.org/login){:target="_blank" rel="noopener"},
   enter `http://localhost:3000`, and choose **Continue to sign in**, then
   **Authorize**. If your browser asks whether the site can reach your local
   network, allow it.
9. Open `my-pod`, then `{{ demo.app }}`, then the container inside it.
   {{ demo.run.find }}

{{ hashes }} Clear everything, ready to run it again {#{{ demo.id }}-clear}

1. Close the private window.
2. Press Ctrl+C in both terminals, to stop the app and the Solid server.
3. Delete the server's data, with its account and Pod:

   ```bash
   just css-clean
   ```

Then start again from `just css-up`.
