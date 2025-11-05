import React from 'react';

function OptionManagement({
    company,
    onClick,
    className,
    status,
    selectedCompany,
    password,
    setPassword,
    onSubmit,
    onBack,
    message
}) {

    // Si esta opción está seleccionada, mostrar el formulario
    if (status && selectedCompany === company) {
        return (
            <div className='optionManagement active' data-type={className}>
                <div className="login-form">
                    <h2>{company}</h2>
                    <form onSubmit={onSubmit}>
                        <div className="form-group">
                            <label htmlFor="password">Contraseña:</label>
                            <input
                                type="password"
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Ingresa tu contraseña"
                                autoFocus
                                required
                            />
                        </div>
                        <div className="form-buttons">
                            <button type="button" onClick={onBack} className="btn-back">
                                Volver
                            </button>
                            <button type="submit" className="btn-submit">
                                Iniciar Sesión
                            </button>
                        </div>
                        {message && <p className="error-message">{message}</p>}
                    </form>
                </div>
            </div>
        );
    }

    // Si no está seleccionada o hay otra seleccionada, mostrar la opción normal o oculta
    return (
        <div
            onClick={selectedCompany ? null : onClick}
            className={`optionManagement ${selectedCompany && selectedCompany !== company ? 'hidden' : ''}`}
            data-type={className}
        >
            <h1>{company}</h1>
        </div>
    );
}

export default OptionManagement;