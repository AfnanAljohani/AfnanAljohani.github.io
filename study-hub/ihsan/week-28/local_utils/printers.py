"""Helpers for showing LLM output in class notebooks."""


class WrapPrinter:
    """Print text in lines of about `width` characters, without splitting words.

    Text can arrive in small chunks (streaming) or all at once.
    Code is printed as it is: lines inside ``` fences, and lines that start with a space.
    """

    def __init__(self, width=80):
        self.width = width
        self.column = 0      # characters already on the current line
        self.word = ""       # the word being built: a chunk can end in the middle of a word
        self.line = ""       # everything seen on the current line so far
        self.mode = None     # "text" (wrap it) or "code" (print as is); None = not decided yet
        self.pending = ""    # first characters of a line, kept until we know its mode
        self.in_code = False # inside a ``` code block?

    def write(self, chunk):
        for char in chunk:
            if char == "\n":
                self._end_line()
                continue
            self.line += char
            if self.mode is None:
                self.pending += char
                self._choose_mode()
            else:
                self._handle(char)

    def _choose_mode(self, line_ended=False):
        p = self.pending
        if self.in_code or p[0] in " \t" or p.startswith("```"):
            self.mode = "code"
        elif "```".startswith(p) and not line_ended:
            return                   # "`" or "``": could still become a ``` fence
        else:
            self.mode = "text"
        self.pending = ""
        for char in p:
            self._handle(char)

    def _handle(self, char):
        if self.mode == "code":
            print(char, end="", flush=True)
        elif char.isspace():         # a space ends the current word
            self._print_word()
        else:
            self.word += char

    def _print_word(self):
        if not self.word:
            return
        if self.column > 0 and self.column + 1 + len(self.word) > self.width:
            print(flush=True)        # no room left: start a new line
            self.column = 0
        if self.column > 0:
            print(" ", end="")
            self.column += 1
        print(self.word, end="", flush=True)
        self.column += len(self.word)
        self.word = ""

    def _finish_line(self):
        if self.mode is None and self.pending:
            self._choose_mode(line_ended=True)
        self._print_word()
        if self.line.lstrip().startswith("```"):
            self.in_code = not self.in_code
        started = bool(self.line)
        self.column, self.line, self.mode = 0, "", None
        return started

    def _end_line(self):
        self._finish_line()
        print(flush=True)

    def close(self):
        if self._finish_line():      # end the last line, if anything is on it
            print(flush=True)


async def print_stream(chunks, width=80):
    """Print an async stream of text chunks in lines of about `width` characters.

    Usage:  await print_stream(result.stream_text(delta=True))
    No close() needed: the last line is finished when the stream ends.
    """
    printer = WrapPrinter(width)
    async for chunk in chunks:
        printer.write(chunk)
    printer.close()


def print_ln(text, width=80):
    """Print a long text in lines of about `width` characters, without splitting words.

    Usage:  print_ln(result.output)
    Anything that is not a string (e.g. a Pydantic object) is printed normally.
    """
    if not isinstance(text, str):
        print(text)
        return
    printer = WrapPrinter(width)
    printer.write(text)
    printer.close()


def show_messages(result_or_messages, max_chars=300, show_instructions=False):
    """Print every part of a run's messages, one line each: kind | content.

    Accepts a run result (uses result.all_messages()) or a list of messages
    (e.g. from capture_run_messages()). A retried tool call or output is shown
    as "tool-return (retried)". Long content is cut at `max_chars` characters.
    show_instructions=True also prints the instructions sent with each request.
    """
    if hasattr(result_or_messages, "all_messages"):
        messages = result_or_messages.all_messages()
    else:
        messages = result_or_messages

    for message in messages:
        if show_instructions and getattr(message, "instructions", None):  # only requests carry instructions
            print(f"{'instructions':<22} | {message.instructions}")
        for part in message.parts:
            kind = part.part_kind
            if getattr(part, "outcome", None) == "retried":
                kind += " (retried)"
            content = getattr(part, "content", None) or getattr(part, "args", None)
            print(f"{kind:<22} | {str(content)[:max_chars]}")
