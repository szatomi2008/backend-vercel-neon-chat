import React from 'react';
import ReactMarkdown from 'react-markdown';
import './App.css';

const MODEL = 'llama-3.1-8b-instant';

async function api(url, method = 'GET', body) {
    const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body && JSON.stringify(body),
    });

    if (response.status === 204) return null;

    const data = await response.json();

    if (!response.ok) throw new Error(data.error);

    return data;
}

export default class App extends React.Component {
    state = {
        isLoading: false,
        userName: '',
        conversations: [],
        conversationId: null,
        conversation: {
            model: MODEL,
            messages: [],
        },
        question: '',
        error: '',
    };

    messagesEndRef = React.createRef();

    componentDidMount() {
        api('/api/user')
            .then(user => this.setState({ userName: user.display_name }))
            .then(this.loadConversations)
            .catch(this.showError);
    }

    componentDidUpdate() {
        this.scrollToBottom();
    }

    scrollToBottom = () => {
        this.messagesEndRef.current?.scrollIntoView({
            behavior: 'smooth',
        });
    };

    showError = (error) => {
        this.setState({ error: error.message, isLoading: false });
    };

    loadConversations = async () => {
        this.setState({ conversations: await api('/api/conversations') });
    };

    openConversation = async (conversation) => {
        if (this.state.isLoading) return;

        this.setState({ conversationId: conversation.id, error: '' });

        try {
            const messages = await api(`/api/messages?conversationId=${conversation.id}`);

            if (this.state.conversationId !== conversation.id) return;

            this.setState({ conversation: { model: conversation.model, messages } });
        } catch (error) {
            this.showError(error);
        }
    };

    deleteConversation = async (e, id) => {
        e.stopPropagation();

        if (this.state.isLoading) return;

        try {
            await api(`/api/conversations?id=${id}`, 'DELETE');

            if (this.state.conversationId === id) this.handleNewChat();

            await this.loadConversations();
        } catch (error) {
            this.showError(error);
        }
    };

    addMessage = (message) => {
        this.setState(prevState => ({
            conversation: {
                ...prevState.conversation,
                messages: [
                    ...prevState.conversation.messages,
                    message,
                ],
            },
        }));
    };

    sendQuestion = async () => {
        const question = this.state.question.trim();

        if (!question || this.state.isLoading) return;

        this.setState({ question: '', isLoading: true, error: '' });
        this.addMessage({ role: 'user', content: question });

        try {
            let { conversationId } = this.state;

            if (!conversationId) {
                conversationId = (await api('/api/conversations', 'POST')).id;
                this.setState({ conversationId });
            }

            this.addMessage(await api('/api/messages', 'POST', { conversationId, content: question }));
            this.setState({ isLoading: false });
        } catch (error) {
            this.showError(error);
        }

        this.loadConversations().catch(this.showError);
    };

    handleEnter = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            this.sendQuestion();
        }
    };

    handleNewChat = () => {
        if (this.state.isLoading) return;

        this.setState({
            question: '',
            error: '',
            conversationId: null,
            conversation: {
                model: MODEL,
                messages: [],
            },
        });
    };

    render() {
        const { messages } = this.state.conversation;

        return (
            <div className="app-shell">
                <aside className="sidebar">
                    <div className="brand">
                        <div className="brand-icon">✦</div>
                        <div>
                            <h1>AI Chat</h1>
                            <span>Your AI workspace</span>
                        </div>
                    </div>

                    <button
                        className="new-chat-btn"
                        onClick={this.handleNewChat}
                    >
                        <span>＋</span> New conversation
                    </button>

                    <div className="sidebar-section">
                        <span className="sidebar-label">YOUR WORKSPACE</span>

                        {this.state.conversations.map(conversation => (
                            <div
                                key={conversation.id}
                                className={`sidebar-item ${
                                    conversation.id === this.state.conversationId ? 'active' : ''
                                }`}
                                onClick={() => this.openConversation(conversation)}
                            >
                                <span className="sidebar-item-icon">💬</span>
                                <span className="sidebar-item-title">{conversation.title}</span>
                                <button
                                    className="delete-btn"
                                    onClick={(e) => this.deleteConversation(e, conversation.id)}
                                    aria-label="Delete conversation"
                                >
                                    ✕
                                </button>
                            </div>
                        ))}
                    </div>

                    <div className="sidebar-footer">
                        <div className="profile-avatar">U</div>
                        <div className="profile-info">
                            <strong>{this.state.userName}</strong>
                            <span>Personal workspace</span>
                        </div>
                        <span className="settings-icon">⚙</span>
                    </div>
                </aside>

                <main className="main-content">
                    <header className="topbar">
                        <div className="mobile-brand">
                            <span className="brand-icon">✦</span>
                            <strong>AI Chat</strong>
                        </div>

                        <div className="model-badge">
                            <span className="status-dot"></span>
                            {this.state.conversation.model}
                        </div>
                    </header>

                    <section className="chat-area">
                        {messages.length === 0 ? (
                            <div className="welcome-screen">
                                <div className="welcome-icon">✦</div>

                                <h2>What can I help you with?</h2>

                                <p>
                                    Start a conversation. Ideas, code, questions
                                    or something completely different.
                                </p>

                                <div className="suggestion-grid">
                                    <button
                                        className="suggestion-card"
                                        onClick={() =>
                                            this.setState({
                                                question: 'Explain how PostgreSQL works.',
                                            })
                                        }
                                    >
                                        <span className="suggestion-icon purple">
                                            ◈
                                        </span>
                                        <strong>Explore databases</strong>
                                        <span>Learn SQL and PostgreSQL</span>
                                    </button>

                                    <button
                                        className="suggestion-card"
                                        onClick={() =>
                                            this.setState({
                                                question: 'Help me build a React application.',
                                            })
                                        }
                                    >
                                        <span className="suggestion-icon blue">
                                            ⌘
                                        </span>
                                        <strong>Write some code</strong>
                                        <span>Build something with React</span>
                                    </button>

                                    <button
                                        className="suggestion-card"
                                        onClick={() =>
                                            this.setState({
                                                question: 'Explain serverless functions.',
                                            })
                                        }
                                    >
                                        <span className="suggestion-icon orange">
                                            ⚡
                                        </span>
                                        <strong>Learn serverless</strong>
                                        <span>Understand backend APIs</span>
                                    </button>

                                    <button
                                        className="suggestion-card"
                                        onClick={() =>
                                            this.setState({
                                                question: 'Give me a project idea.',
                                            })
                                        }
                                    >
                                        <span className="suggestion-icon green">
                                            ✧
                                        </span>
                                        <strong>Get inspired</strong>
                                        <span>Discover a new project</span>
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="messages-container">
                                {messages.map((msg, index) => {
                                    const cleaned = msg.content
                                        .replace(
                                            /<think>[\s\S]*?<\/think>/g,
                                            ''
                                        )
                                        .trim();

                                    const isUser = msg.role === 'user';

                                    return (
                                        <div
                                            className={`message-row ${
                                                isUser ? 'user-row' : 'assistant-row'
                                            }`}
                                            key={index}
                                        >
                                            {!isUser && (
                                                <div className="avatar assistant-avatar">
                                                    ✦
                                                </div>
                                            )}

                                            <div
                                                className={`message-bubble ${
                                                    isUser
                                                        ? 'user-bubble'
                                                        : 'assistant-bubble'
                                                }`}
                                            >
                                                {isUser ? (
                                                    <div>{cleaned}</div>
                                                ) : (
                                                    <ReactMarkdown>
                                                        {cleaned}
                                                    </ReactMarkdown>
                                                )}
                                            </div>

                                            {isUser && (
                                                <div className="avatar user-avatar">
                                                    U
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}

                                {this.state.isLoading && (
                                    <div className="message-row assistant-row">
                                        <div className="avatar assistant-avatar">
                                            ✦
                                        </div>

                                        <div className="message-bubble assistant-bubble">
                                            <div className="typing-indicator">
                                                <span></span>
                                                <span></span>
                                                <span></span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div ref={this.messagesEndRef} />
                            </div>
                        )}
                    </section>

                    <footer className="chat-footer">
                        <div className="input-wrapper">
                            <textarea
                                value={this.state.question}
                                onChange={(e) =>
                                    this.setState({
                                        question: e.target.value,
                                    })
                                }
                                onKeyDown={this.handleEnter}
                                placeholder="Message your AI assistant..."
                                rows={1}
                                disabled={this.state.isLoading}
                            />

                            <button
                                className="send-btn"
                                onClick={this.sendQuestion}
                                disabled={
                                    !this.state.question.trim() ||
                                    this.state.isLoading
                                }
                                aria-label="Send message"
                            >
                                ↑
                            </button>
                        </div>

                        <div className="input-hint">
                            {this.state.error || 'Enter to send · Shift + Enter for a new line'}
                        </div>
                    </footer>
                </main>
            </div>
        );
    }
}
