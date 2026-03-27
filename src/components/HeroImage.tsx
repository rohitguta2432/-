import React from 'react';
import { View, Text, ImageBackground, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

interface HeroImageProps {
  label?: string;
  title: string;
  imageSource?: any;
}

const overlay = { backgroundColor: 'rgba(0,0,0,0.45)', ...StyleSheet.absoluteFillObject };

function HeroContent({ label, title }: { label?: string; title: string }) {
  return (
    <View style={styles.textContainer}>
      {label != null ? <Text style={styles.label}>{label.toUpperCase()}</Text> : null}
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

export default function HeroImage({ label, title, imageSource }: HeroImageProps) {
  if (imageSource != null) {
    return (
      <ImageBackground source={imageSource} style={styles.wrapper} imageStyle={styles.image}>
        <View style={overlay} />
        <HeroContent label={label} title={title} />
      </ImageBackground>
    );
  }

  return (
    <View style={[styles.wrapper, styles.fallback]}>
      <HeroContent label={label} title={title} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    height: 200,
    marginHorizontal: 20,
    borderRadius: 16,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  image: {
    borderRadius: 16,
  },
  fallback: {
    backgroundColor: colors.surface,
  },
  textContainer: {
    padding: 16,
  },
  label: {
    color: colors.goldAccent,
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: 6,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: 'bold',
    lineHeight: 34,
  },
});
