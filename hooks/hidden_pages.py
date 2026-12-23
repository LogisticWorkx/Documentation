"""
MkDocs hook: pages that are online but hidden, for people who get the direct link (docs/en/Development).

Every page in a folder of HIDDEN_FOLDERS:
- only exists in the language it's written in: the i18n plugin would otherwise copy it to the other languages
- has no links to the page in other languages, so also no language switcher
- isn't in the sitemap, the search or search engines (overrides/main.html turns "hidden" into a noindex tag)
- has no PDF: generate-pdfs.js skips pages with that noindex tag

Their own section in the menu is in mkdocs.yml: extra > hidden_nav. It's only in the menu on the hidden pages
themselves, after the normal sections. not_in_nav in mkdocs.yml prevents a message in the build about pages that
aren't in the normal menu.
"""
import copy

from mkdocs.exceptions import PluginError
from mkdocs.plugins import event_priority
from mkdocs.structure.nav import Section
from mkdocs.structure.pages import Page

HIDDEN_FOLDERS = ("en/Development/",)

_sections = []


def is_hidden(file):
    return file.src_uri.startswith(HIDDEN_FOLDERS)


@event_priority(-200)  # after the i18n plugin (-100), which adds the copies for the other languages
def on_files(files, config):
    i18n = config.plugins["i18n"]
    language = i18n.current_language

    # The sitemap is made from the i18n plugin's own list of pages
    pages = i18n.i18n_files_per_language[language]
    i18n.i18n_files_per_language[language] = [page for page in pages if not is_hidden(page)]

    for file in list(files):
        if is_hidden(file) and not file.src_uri.startswith(language + "/"):
            files.remove(file)
    return files


@event_priority(-200)  # after the i18n plugin (-100), which makes the menu of this language
def on_nav(nav, config, files):
    _sections.clear()
    hidden_files = {file.src_uri.split("/", 1)[1]: file for file in files.documentation_pages() if is_hidden(file)}
    if not hidden_files:
        return nav  # this language has no hidden pages

    for entry in config.extra.get("hidden_nav", []):
        for section_title, items in entry.items():
            pages = []
            for item in items:
                for title, path in item.items():
                    if path not in hidden_files:
                        raise PluginError(f"hidden_nav in mkdocs.yml: '{path}' doesn't exist")
                    file = hidden_files[path]
                    page = file.page or Page(title, file, config)
                    page.title = title
                    pages.append(page)

            section = Section(section_title, pages)
            for page, previous_page, next_page in zip(pages, [None] + pages, pages[1:] + [None]):
                page.parent = section
                page.previous_page = previous_page
                page.next_page = next_page
            _sections.append(section)
    return nav


def on_page_markdown(markdown, page, config, files):
    if is_hidden(page.file):
        page.meta["hidden"] = True
        page.meta["search"] = {"exclude": True}
    return markdown


@event_priority(-200)  # after the i18n plugin (50), which sets the links again for every page
def on_page_context(context, page, config, nav):
    if is_hidden(page.file):
        config.extra.alternate = []
        # A menu of its own, so the normal pages don't get the hidden sections
        context["nav"] = copy.copy(nav)
        context["nav"].items = nav.items + _sections
    return context
