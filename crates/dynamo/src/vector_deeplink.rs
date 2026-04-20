use anyhow::Result;
use base64::{engine::general_purpose::URL_SAFE_NO_PAD, Engine as _};
use thiserror::Error;

use crate::vector::vector;

#[derive(Error, Debug)]
pub enum DecodeError {
    #[error("Failed to decode vector deeplink")]
    AllMethodsFailed,
}

pub fn encode(vector: &vector) -> Result<String, serde_json::Error> {
    let vector_json = serde_json::to_string(vector)?;
    let encoded = URL_SAFE_NO_PAD.encode(vector_json.as_bytes());
    Ok(encoded)
}

pub fn decode(link: &str) -> Result<vector, DecodeError> {
    // Handle the current format: URL-safe Base64 without padding.
    if let Ok(decoded_bytes) = URL_SAFE_NO_PAD.decode(link) {
        if let Ok(vector_json) = String::from_utf8(decoded_bytes) {
            if let Ok(vector) = serde_json::from_str::<vector>(&vector_json) {
                return Ok(vector);
            }
        }
    }

    // Handle legacy formats of 'standard base64 encoded' and standard base64 encoded that was then url encoded.
    if let Ok(url_decoded) = urlencoding::decode(link) {
        if let Ok(decoded_bytes) =
            base64::engine::general_purpose::STANDARD.decode(url_decoded.as_bytes())
        {
            if let Ok(vector_json) = String::from_utf8(decoded_bytes) {
                if let Ok(vector) = serde_json::from_str::<vector>(&vector_json) {
                    return Ok(vector);
                }
            }
        }
    }

    Err(DecodeError::AllMethodsFailed)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::vector::vector;

    fn create_test_vector() -> vector {
        vector::builder()
            .title("Test vector")
            .description("A test vector for deeplink encoding/decoding")
            .instructions("Act as a helpful assistant")
            .build()
            .expect("Failed to build test vector")
    }

    #[test]
    fn test_encode_decode_round_trip() {
        let original_vector = create_test_vector();

        let encoded = encode(&original_vector).expect("Failed to encode vector");
        assert!(!encoded.is_empty());

        let decoded_vector = decode(&encoded).expect("Failed to decode vector");

        assert_eq!(original_vector.title, decoded_vector.title);
        assert_eq!(original_vector.description, decoded_vector.description);
        assert_eq!(original_vector.instructions, decoded_vector.instructions);
        assert_eq!(original_vector.version, decoded_vector.version);
    }

    #[test]
    fn test_decode_legacy_standard_base64() {
        let vector = create_test_vector();
        let vector_json = serde_json::to_string(&vector).unwrap();
        let legacy_encoded =
            base64::engine::general_purpose::STANDARD.encode(vector_json.as_bytes());

        let decoded_vector = decode(&legacy_encoded).expect("Failed to decode legacy format");
        assert_eq!(vector.title, decoded_vector.title);
        assert_eq!(vector.description, decoded_vector.description);
        assert_eq!(vector.instructions, decoded_vector.instructions);
    }

    #[test]
    fn test_decode_legacy_url_encoded_base64() {
        let vector = create_test_vector();
        let vector_json = serde_json::to_string(&vector).unwrap();
        let base64_encoded =
            base64::engine::general_purpose::STANDARD.encode(vector_json.as_bytes());
        let url_encoded = urlencoding::encode(&base64_encoded);

        let decoded_vector =
            decode(&url_encoded).expect("Failed to decode URL-encoded legacy format");
        assert_eq!(vector.title, decoded_vector.title);
        assert_eq!(vector.description, decoded_vector.description);
        assert_eq!(vector.instructions, decoded_vector.instructions);
    }

    #[test]
    fn test_decode_invalid_input() {
        let result = decode("invalid_base64!");
        assert!(result.is_err());
        assert!(matches!(result.unwrap_err(), DecodeError::AllMethodsFailed));
    }
}
