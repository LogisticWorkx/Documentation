"""
MkDocs hook: a "page not found" page (404.html) per language.

The i18n plugin builds the languages one after the other, and each of them writes the same site/404.html. So the
last one (French) was shown to everyone. This keeps the page of every language: the default language (English) gets
404.html and the others <language>/404.html.

GitHub Pages always shows the 404.html in the root. For an address in the folder of another language, that page sends
the visitor on to the 404.html in there. See overrides/404.html.
"""
import os

from mkdocs.plugins import event_priority

_pages = {}


def on_post_template(output_content, template_name, config):
    if template_name == "404.html":
        _pages[config.plugins["i18n"].current_language] = output_content
    return output_content


@event_priority(-200)  # after the i18n plugin (-100), which builds the other languages in its on_post_build
def on_post_build(config):
    i18n = config.plugins.get("i18n")
    if i18n is None or i18n.building:
        return  # one of the i18n plugin's builds of a single language

    for language, page in _pages.items():
        folder = "" if language == i18n.default_language else language
        os.makedirs(os.path.join(config.site_dir, folder), exist_ok=True)
        with open(os.path.join(config.site_dir, folder, "404.html"), "w", encoding="utf-8", newline="\n") as file:
            file.write(page)
