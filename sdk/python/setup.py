from setuptools import setup, find_packages

setup(
    name="resonix",
    version="0.1.0",
    description="Python client for the Resonix speech API",
    author="Resonix AI",
    author_email="dev@resonix.ai",
    url="https://github.com/ASM010101/Resonix",
    packages=find_packages(),
    python_requires=">=3.8",
    install_requires=[],
    classifiers=[
        "Programming Language :: Python :: 3",
        "License :: OSI Approved :: MIT License",
        "Operating System :: OS Independent",
    ],
)
