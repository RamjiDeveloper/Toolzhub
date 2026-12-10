
import sys
import os
import nbformat
import pypandoc

from nbconvert import (
    HTMLExporter,
    ScriptExporter,
    MarkdownExporter,
    WebPDFExporter,
)
from nbconvert.writers import FilesWriter


def convert_notebook(input_file, output_format, output_file):

    notebook = nbformat.read(input_file, as_version=4)

    # Validate notebook
    nbformat.validate(notebook)

    output_format = output_format.lower()

    if output_format == "html":

        exporter = HTMLExporter()
        output, resources = exporter.from_notebook_node(notebook)

        with open(output_file, "w", encoding="utf-8") as file:
            file.write(output)

    elif output_format == "py":

        exporter = ScriptExporter()
        output, resources = exporter.from_notebook_node(notebook)

        with open(output_file, "w", encoding="utf-8") as file:
            file.write(output)

    elif output_format == "md":

        exporter = MarkdownExporter()
        output, resources = exporter.from_notebook_node(notebook)

        # Save Markdown and extracted resources together
        writer = FilesWriter()
        writer.build_directory = os.path.dirname(output_file)
        writer.write(output, resources, notebook_name="notebook")

        generated_md = os.path.join(
            os.path.dirname(output_file),
            "notebook.md"
        )

        if os.path.exists(generated_md):
            os.replace(generated_md, output_file)

    elif output_format == "pdf":

        exporter = WebPDFExporter()
        output, resources = exporter.from_notebook_node(notebook)

        if isinstance(output, str):
            output = output.encode("utf-8")

        with open(output_file, "wb") as file:
            file.write(output)

    elif output_format == "docx":

        exporter = MarkdownExporter()
        markdown, resources = exporter.from_notebook_node(notebook)

        pypandoc.convert_text(
            markdown,
            "docx",
            format="md",
            outputfile=output_file,
            extra_args=["--standalone"]
        )

    else:
        raise ValueError("Unsupported conversion format")

    if not os.path.exists(output_file):
        raise RuntimeError("Converted file was not created.")

    if os.path.getsize(output_file) == 0:
        raise RuntimeError("Converted file is empty.")

    print("SUCCESS: Conversion completed.")
    print(output_file)


if __name__ == "__main__":

    if len(sys.argv) != 4:
        print(
            "Usage: python convert_ipynb.py "
            "input.ipynb format output"
        )
        sys.exit(1)

    input_file = sys.argv[1]
    output_format = sys.argv[2]
    output_file = sys.argv[3]

    try:
        convert_notebook(
            input_file,
            output_format,
            output_file
        )

    except Exception as error:
        print(
            "Conversion Error:",
            str(error),
            file=sys.stderr
        )
        sys.exit(1)
