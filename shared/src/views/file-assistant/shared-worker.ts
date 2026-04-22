const connections = new Set<MessagePort>()
self.onconnect = event => {
	const [port] = event.ports
	connections.add(port)
	port.onmessage = event => {
		for (const connection of connections) {
			connection.postMessage(event.data)
		}
	}
}
