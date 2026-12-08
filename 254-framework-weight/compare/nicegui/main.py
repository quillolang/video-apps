import os

from nicegui import ui


@ui.page('/', title='Hello')
def hello():
    ui.html('Hello, world', tag='h1')
    ui.html('This page is plain text.', tag='p')


@ui.page('/counter', title='Counter')
def counter():
    count = {'value': 0}
    ui.html('Counter', tag='h1')
    ui.html(tag='p').bind_content_from(count, 'value', backward=lambda n: f'Count: {n}')
    ui.button('+1', on_click=lambda: count.update(value=count['value'] + 1))


ui.run(host='127.0.0.1', port=int(os.environ['PORT']), reload=False, show=False)
