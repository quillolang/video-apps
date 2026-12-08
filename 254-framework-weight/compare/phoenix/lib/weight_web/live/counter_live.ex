defmodule WeightWeb.CounterLive do
  use WeightWeb, :live_view

  def render(assigns) do
    ~H"""
    <h1>Counter</h1>
    <p>Count: {@count}</p>
    <button phx-click="inc">+1</button>
    """
  end

  def mount(_params, _session, socket) do
    {:ok, assign(socket, page_title: "Counter", count: 0)}
  end

  def handle_event("inc", _params, socket) do
    {:noreply, update(socket, :count, &(&1 + 1))}
  end
end
