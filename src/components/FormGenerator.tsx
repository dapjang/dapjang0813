'use client';

import { useState, useEffect } from 'react';

interface SchemaField {
  type: string;
  minLength?: number;
  maxLength?: number;
  format?: string;
  items?: SchemaField;
  maxItems?: number;
  properties?: Record<string, SchemaField>;
  required?: string[];
  additionalProperties?: boolean;
}

interface Schema {
  $schema: string;
  title: string;
  type: string;
  required: string[];
  properties: Record<string, SchemaField>;
  additionalProperties: boolean;
}

interface FormGeneratorProps {
  schema: Schema;
  initialData?: Record<string, any>;
  onSubmit: (data: Record<string, any>) => void;
  onCancel?: () => void;
  loading?: boolean;
}

export default function FormGenerator({
  schema,
  initialData = {},
  onSubmit,
  onCancel,
  loading = false
}: FormGeneratorProps) {
  const [formData, setFormData] = useState<Record<string, any>>(initialData);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateField = (fieldName: string, value: any, field: SchemaField): string => {
    if (schema.required?.includes(fieldName) && (!value || value === '')) {
      return '필수 입력 항목입니다.';
    }

    if (value && field.type === 'string') {
      if (field.minLength && value.length < field.minLength) {
        return `최소 ${field.minLength}자 이상 입력해주세요.`;
      }
      if (field.maxLength && value.length > field.maxLength) {
        return `최대 ${field.maxLength}자까지 입력 가능합니다.`;
      }
    }

    if (value && field.format === 'date') {
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        return '올바른 날짜 형식이 아닙니다.';
      }
    }

    if (value && field.format === 'uri') {
      try {
        new URL(value);
      } catch {
        return '올바른 URL 형식이 아닙니다.';
      }
    }

    return '';
  };

  const handleInputChange = (fieldName: string, value: any, field: SchemaField) => {
    const newFormData = { ...formData, [fieldName]: value };
    setFormData(newFormData);

    const error = validateField(fieldName, value, field);
    setErrors(prev => ({
      ...prev,
      [fieldName]: error
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 전체 폼 유효성 검사
    const newErrors: Record<string, string> = {};
    let hasErrors = false;

    Object.entries(schema.properties).forEach(([fieldName, field]) => {
      const error = validateField(fieldName, formData[fieldName], field);
      if (error) {
        newErrors[fieldName] = error;
        hasErrors = true;
      }
    });

    setErrors(newErrors);

    if (!hasErrors) {
      onSubmit(formData);
    }
  };

  const renderField = (fieldName: string, field: SchemaField) => {
    const value = formData[fieldName] || '';
    const error = errors[fieldName];
    const isRequired = schema.required?.includes(fieldName);

    const baseClasses = "w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500";
    const errorClasses = error ? "border-red-300" : "border-gray-300";

    if (field.type === 'string') {
      if (field.format === 'date') {
        return (
          <input
            type="date"
            value={value}
            onChange={(e) => handleInputChange(fieldName, e.target.value, field)}
            className={`${baseClasses} ${errorClasses}`}
            required={isRequired}
          />
        );
      }

      if (field.maxLength && field.maxLength > 200) {
        return (
          <textarea
            value={value}
            onChange={(e) => handleInputChange(fieldName, e.target.value, field)}
            className={`${baseClasses} ${errorClasses}`}
            rows={4}
            placeholder={`${fieldName}을 입력하세요...`}
            required={isRequired}
          />
        );
      }

      return (
        <input
          type="text"
          value={value}
          onChange={(e) => handleInputChange(fieldName, e.target.value, field)}
          className={`${baseClasses} ${errorClasses}`}
          placeholder={`${fieldName}을 입력하세요...`}
          required={isRequired}
        />
      );
    }

    if (field.type === 'array' && field.items) {
      return (
        <div>
          <input
            type="text"
            value={value}
            onChange={(e) => handleInputChange(fieldName, e.target.value, field)}
            className={`${baseClasses} ${errorClasses}`}
            placeholder="쉼표로 구분하여 입력하세요..."
            required={isRequired}
          />
          <p className="text-xs text-gray-500 mt-1">
            쉼표(,)로 구분하여 여러 항목을 입력할 수 있습니다.
          </p>
        </div>
      );
    }

    if (field.type === 'object' && field.properties) {
      return (
        <div className="space-y-2 p-3 border border-gray-200 rounded-md">
          {Object.entries(field.properties).map(([subFieldName, subField]) => (
            <div key={subFieldName}>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {subFieldName}
                {field.required?.includes(subFieldName) && <span className="text-red-500">*</span>}
              </label>
              {renderField(`${fieldName}.${subFieldName}`, subField)}
            </div>
          ))}
        </div>
      );
    }

    return (
      <input
        type="text"
        value={value}
        onChange={(e) => handleInputChange(fieldName, e.target.value, field)}
        className={`${baseClasses} ${errorClasses}`}
        placeholder={`${fieldName}을 입력하세요...`}
        required={isRequired}
      />
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        {Object.entries(schema.properties).map(([fieldName, field]) => (
          <div key={fieldName}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {fieldName}
              {schema.required?.includes(fieldName) && <span className="text-red-500">*</span>}
            </label>
            {renderField(fieldName, field)}
            {errors[fieldName] && (
              <p className="text-sm text-red-600 mt-1">{errors[fieldName]}</p>
            )}
            {field.maxLength && (
              <p className="text-xs text-gray-500 mt-1">
                최대 {field.maxLength}자
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="flex space-x-4">
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {loading ? '처리 중...' : '제출'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
          >
            취소
          </button>
        )}
      </div>
    </form>
  );
} 