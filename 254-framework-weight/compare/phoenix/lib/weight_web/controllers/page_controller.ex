defmodule WeightWeb.PageController do
  use WeightWeb, :controller

  def hello(conn, _params) do
    render(conn, :hello, page_title: "Hello")
  end
end
