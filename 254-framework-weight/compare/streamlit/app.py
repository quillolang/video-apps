import streamlit as st

hello = st.Page("pages/hello.py", title="Hello", default=True)
counter = st.Page("pages/counter.py", title="Counter", url_path="counter")

st.navigation([hello, counter]).run()
