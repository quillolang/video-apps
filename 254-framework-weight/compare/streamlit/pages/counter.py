import streamlit as st

if "count" not in st.session_state:
    st.session_state.count = 0


def add_one():
    st.session_state.count += 1


st.title("Counter")
st.write(f"Count: {st.session_state.count}")
st.button("+1", on_click=add_one)
