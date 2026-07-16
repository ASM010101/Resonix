from setuptools import setup, find_packages

setup(
    name="resonix",
    version="0.1.0",
    description="Official Python SDK for Resonix AI — voice generation, cloning, and streaming",
    author="Resonix AI",
    author_email="dev@resonix.ai",
    url="https://github.com/resonix/resonix-python",
    packages=find_packages(),
    python_requires=">=3.8",
    install_requires=[],
    classifiers=[
        "Programming Language :: Python :: 3",
        "License :: OSI Approved :: MIT License",
        "Operating System :: OS Independent",
    ],
)
