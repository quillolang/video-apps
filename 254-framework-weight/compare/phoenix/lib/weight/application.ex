defmodule Weight.Application do
  # See https://elixir.hexdocs.pm/Application.html
  # for more information on OTP Applications
  @moduledoc false

  use Application

  @impl true
  def start(_type, _args) do
    children = [
      WeightWeb.Telemetry,
      {DNSCluster, query: Application.get_env(:weight, :dns_cluster_query) || :ignore},
      {Phoenix.PubSub, name: Weight.PubSub},
      # Start a worker by calling: Weight.Worker.start_link(arg)
      # {Weight.Worker, arg},
      # Start to serve requests, typically the last entry
      WeightWeb.Endpoint
    ]

    # See https://elixir.hexdocs.pm/Supervisor.html
    # for other strategies and supported options
    opts = [strategy: :one_for_one, name: Weight.Supervisor]
    Supervisor.start_link(children, opts)
  end

  # Tell Phoenix to update the endpoint configuration
  # whenever the application is updated.
  @impl true
  def config_change(changed, _new, removed) do
    WeightWeb.Endpoint.config_change(changed, removed)
    :ok
  end
end
