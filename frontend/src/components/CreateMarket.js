import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { ethers } from 'ethers';
import './CreateMarket.css';

const CreateMarket = ({ signer, contractAddress, onClose, onMarketCreated }) => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 0,
    outcomes: ['', ''],
    closingDays: 7,
    resolutionDays: 14,
    imageUrl: '',
    tags: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const categories = [
    { id: 0, name: t('sports'), icon: '⚽' },
    { id: 1, name: t('politics'), icon: '🏛️' },
    { id: 2, name: t('crypto'), icon: '₿' },
    { id: 3, name: t('entertainment'), icon: '🎬' },
    { id: 4, name: t('weather'), icon: '🌤️' },
    { id: 5, name: t('economics'), icon: '📈' },
    { id: 6, name: t('technology'), icon: '🔬' }
  ];

  const PREDICTION_MARKETS_ABI = [
    "function createMarket(string, string, uint8, string[], uint256, uint256, address, string, string[])"
  ];

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = t('titleRequired');
    }

    if (!formData.description.trim()) {
      newErrors.description = t('descriptionRequired');
    }

    if (formData.outcomes.length < 2) {
      newErrors.outcomes = t('minimumTwoOutcomes');
    }

    for (let i = 0; i < formData.outcomes.length; i++) {
      if (!formData.outcomes[i].trim()) {
        newErrors[`outcome_${i}`] = t('outcomeRequired');
      }
    }

    if (formData.closingDays < 1) {
      newErrors.closingDays = t('invalidClosingTime');
    }

    if (formData.resolutionDays <= formData.closingDays) {
      newErrors.resolutionDays = t('invalidResolutionTime');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }));
    }
  };

  const handleOutcomeChange = (index, value) => {
    const newOutcomes = [...formData.outcomes];
    newOutcomes[index] = value;
    setFormData(prev => ({
      ...prev,
      outcomes: newOutcomes
    }));

    // Clear outcome error
    if (errors[`outcome_${index}`]) {
      setErrors(prev => ({
        ...prev,
        [`outcome_${index}`]: undefined
      }));
    }
  };

  const addOutcome = () => {
    if (formData.outcomes.length < 6) {
      setFormData(prev => ({
        ...prev,
        outcomes: [...prev.outcomes, '']
      }));
    }
  };

  const removeOutcome = (index) => {
    if (formData.outcomes.length > 2) {
      const newOutcomes = formData.outcomes.filter((_, i) => i !== index);
      setFormData(prev => ({
        ...prev,
        outcomes: newOutcomes
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setIsLoading(true);

      const contract = new ethers.Contract(contractAddress, PREDICTION_MARKETS_ABI, signer);

      // Calculate timestamps
      const now = Math.floor(Date.now() / 1000);
      const closingTime = now + (formData.closingDays * 24 * 60 * 60);
      const resolutionTime = now + (formData.resolutionDays * 24 * 60 * 60);

      // Process tags
      const tags = formData.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);

      // Filter empty outcomes
      const outcomes = formData.outcomes.filter(outcome => outcome.trim().length > 0);

      const tx = await contract.createMarket(
        formData.title.trim(),
        formData.description.trim(),
        formData.category,
        outcomes,
        closingTime,
        resolutionTime,
        ethers.ZeroAddress, // Let contract set default resolver
        formData.imageUrl.trim(),
        tags
      );

      await tx.wait();
      
      onMarketCreated();
      
    } catch (error) {
      console.error('Error creating market:', error);
      setErrors({ submit: t('marketCreationFailed') + ': ' + error.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="create-market-overlay" onClick={onClose}>
      <div className="create-market-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{t('createNewMarket')}</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="create-market-form">
          <div className="form-section">
            <h3>{t('basicInformation')}</h3>
            
            <div className="form-group">
              <label htmlFor="title">{t('marketTitle')} *</label>
              <input
                id="title"
                type="text"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder={t('marketTitlePlaceholder')}
                className={errors.title ? 'error' : ''}
                maxLength={200}
              />
              {errors.title && <span className="error-message">{errors.title}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="description">{t('marketDescription')} *</label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder={t('marketDescriptionPlaceholder')}
                className={errors.description ? 'error' : ''}
                rows={4}
                maxLength={1000}
              />
              {errors.description && <span className="error-message">{errors.description}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="category">{t('category')} *</label>
              <div className="category-selector">
                {categories.map(category => (
                  <button
                    key={category.id}
                    type="button"
                    className={`category-option ${formData.category === category.id ? 'selected' : ''}`}
                    onClick={() => handleInputChange('category', category.id)}
                  >
                    <span className="category-icon">{category.icon}</span>
                    <span className="category-name">{category.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="imageUrl">{t('imageUrl')} ({t('optional')})</label>
              <input
                id="imageUrl"
                type="url"
                value={formData.imageUrl}
                onChange={(e) => handleInputChange('imageUrl', e.target.value)}
                placeholder="https://example.com/image.jpg"
              />
            </div>
          </div>

          <div className="form-section">
            <h3>{t('outcomes')}</h3>
            <p className="section-description">{t('outcomesDescription')}</p>
            
            <div className="outcomes-list">
              {formData.outcomes.map((outcome, index) => (
                <div key={index} className="outcome-input-group">
                  <input
                    type="text"
                    value={outcome}
                    onChange={(e) => handleOutcomeChange(index, e.target.value)}
                    placeholder={`${t('outcome')} ${index + 1}`}
                    className={errors[`outcome_${index}`] ? 'error' : ''}
                    maxLength={100}
                  />
                  {formData.outcomes.length > 2 && (
                    <button
                      type="button"
                      className="remove-outcome-btn"
                      onClick={() => removeOutcome(index)}
                    >
                      ×
                    </button>
                  )}
                  {errors[`outcome_${index}`] && (
                    <span className="error-message">{errors[`outcome_${index}`]}</span>
                  )}
                </div>
              ))}
            </div>
            
            {formData.outcomes.length < 6 && (
              <button
                type="button"
                className="add-outcome-btn"
                onClick={addOutcome}
              >
                + {t('addOutcome')}
              </button>
            )}
            
            {errors.outcomes && <span className="error-message">{errors.outcomes}</span>}
          </div>

          <div className="form-section">
            <h3>{t('timing')}</h3>
            
            <div className="timing-grid">
              <div className="form-group">
                <label htmlFor="closingDays">{t('closingTime')} *</label>
                <select
                  id="closingDays"
                  value={formData.closingDays}
                  onChange={(e) => handleInputChange('closingDays', parseInt(e.target.value))}
                  className={errors.closingDays ? 'error' : ''}
                >
                  <option value={1}>{t('1Day')}</option>
                  <option value={3}>{t('3Days')}</option>
                  <option value={7}>{t('1Week')}</option>
                  <option value={14}>{t('2Weeks')}</option>
                  <option value={30}>{t('1Month')}</option>
                  <option value={90}>{t('3Months')}</option>
                </select>
                {errors.closingDays && <span className="error-message">{errors.closingDays}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="resolutionDays">{t('resolutionTime')} *</label>
                <select
                  id="resolutionDays"
                  value={formData.resolutionDays}
                  onChange={(e) => handleInputChange('resolutionDays', parseInt(e.target.value))}
                  className={errors.resolutionDays ? 'error' : ''}
                >
                  <option value={7}>{t('1Week')}</option>
                  <option value={14}>{t('2Weeks')}</option>
                  <option value={30}>{t('1Month')}</option>
                  <option value={60}>{t('2Months')}</option>
                  <option value={90}>{t('3Months')}</option>
                  <option value={180}>{t('6Months')}</option>
                </select>
                {errors.resolutionDays && <span className="error-message">{errors.resolutionDays}</span>}
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>{t('additionalInfo')}</h3>
            
            <div className="form-group">
              <label htmlFor="tags">{t('tags')} ({t('optional')})</label>
              <input
                id="tags"
                type="text"
                value={formData.tags}
                onChange={(e) => handleInputChange('tags', e.target.value)}
                placeholder={t('tagsPlaceholder')}
              />
              <small className="form-help">{t('tagsHelp')}</small>
            </div>
          </div>

          {errors.submit && (
            <div className="submit-error">
              {errors.submit}
            </div>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={onClose}
              disabled={isLoading}
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="submit-btn"
              disabled={isLoading}
            >
              {isLoading ? t('creating') : t('createMarket')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateMarket;
